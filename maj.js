/* SPDX-License-Identifier: GPL-3.0-or-later — Copyright (C) 2026 jeremdevgit — voir LICENSE */
// Avis de mise à jour du fichier hors ligne (Batailles-de-France-hors-ligne.html), seul à embarquer ce script (voir
// construire.py) : la version en ligne est servie par le serveur du jeu et est toujours à jour au rechargement.
// Si l'on est en ligne et si le réglage est actif, une seule requête vers l'API publique de GitHub (releases/latest) ;
// si la version publiée est plus récente, un bandeau avec un lien vers la release. Rien n'est envoyé (pas de cookie,
// pas d'identifiant, pas de référent) ; rien ne se remplace seul.
// Toute valeur venue du réseau est validée puis affichée comme texte (jamais comme HTML).
(function (racine) {
  "use strict";
  const DEPOT = "jeremdevgit/batailles-de-france";
  const CLE_REGLAGE = "maj-auto";
  // Remplacé par construire.py (numéro de la dernière version du CHANGELOG) dans les fichiers hors ligne
  const VERSION_APP = "@@VERSION@@";
  const SEMVER = /^v?(\d{1,6})\.(\d{1,6})\.(\d{1,6})$/;

  // Retourne [majeur, mineur, correctif] ou null si ce n'est pas un numéro de version valide
  function analyser(v) {
    const m = SEMVER.exec(String(v == null ? "" : v).trim());
    return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
  }
  // 1 si a > b, -1 si a < b, 0 si égales ; null si l'une des deux n'est pas valide
  function comparer(a, b) {
    const x = analyser(a), y = analyser(b);
    if (!x || !y) return null;
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
    return 0;
  }
  function reglageActif(stockage) {
    try { return stockage.getItem(CLE_REGLAGE) !== "0"; } catch (e) { return true; }
  }

  // Interroge GitHub ; retourne { version, url } si une version plus récente existe, sinon null. Ne lève jamais.
  async function chercher(env) {
    try {
      if (!env.horsLigne || !env.enLigne || !env.actif || !analyser(env.version)) return null;
      const r = await env.fetch("https://api.github.com/repos/" + DEPOT + "/releases/latest", {
        headers: { Accept: "application/vnd.github+json" },
        credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
      });
      if (!r || !r.ok) return null;
      const j = await r.json();
      if (!j || typeof j.tag_name !== "string" || j.draft === true || j.prerelease === true) return null;
      if (comparer(j.tag_name, env.version) !== 1) return null;
      const v = j.tag_name.trim().replace(/^v/, "");
      const prefixe = "https://github.com/" + DEPOT + "/releases/";
      const url = typeof j.html_url === "string" && j.html_url.startsWith(prefixe) && !/[\s"'<>]/.test(j.html_url)
        ? j.html_url : prefixe + "latest";
      return { version: v, url: url };
    } catch (e) { return null; }
  }

  function bandeau(doc, texte, actions) {
    const b = doc.createElement("div");
    b.setAttribute("role", "status");
    b.setAttribute("data-maj", "");
    b.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;max-width:min(92vw,560px);" +
      "display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;padding:10px 16px;border-radius:12px;" +
      "background:#1d2140;color:#fff;font:500 14px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)";
    const t = doc.createElement("span");
    t.textContent = texte;
    b.appendChild(t);
    for (const a of actions) b.appendChild(a);
    doc.body.appendChild(b);
    return b;
  }
  function bouton(doc, texte, onclick) {
    const x = doc.createElement("button");
    x.type = "button";
    x.textContent = texte;
    x.style.cssText = "font:inherit;cursor:pointer;padding:4px 12px;border-radius:8px;border:1px solid #fff;background:transparent;color:#fff";
    x.addEventListener("click", onclick);
    return x;
  }

  // Bandeau « Version X disponible » + lien vers la release (fichier hors ligne)
  function afficherRelease(doc, trad, info) {
    const a = doc.createElement("a");
    a.textContent = trad("Télécharger la nouvelle version");
    a.href = info.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.style.cssText = "color:#fff;text-decoration:underline";
    const b = bandeau(doc, trad("Version {v} disponible", { v: info.version }), [a]);
    b.appendChild(bouton(doc, trad("Plus tard"), () => b.remove()));
    return b;
  }

  // Réglage permanent en bas de la page, uniquement dans les fichiers hors ligne
  function afficherReglage(doc, trad, stockage) {
    const l = doc.createElement("label");
    l.setAttribute("data-maj-reglage", "");
    // Le corps de la page ne défile pas (overflow:hidden) : un élément ajouté en fin de page serait invisible. On le fixe donc
    // discrètement dans un coin de la fenêtre.
    l.style.cssText = "position:fixed;left:6px;bottom:6px;z-index:2147482999;display:flex;align-items:center;gap:4px;max-width:min(60vw,360px);" +
      "padding:3px 8px;border-radius:8px;background:rgba(20,20,30,.82);color:#fff;font:11px/1.3 system-ui,sans-serif;opacity:.55;cursor:pointer";
    l.addEventListener("mouseenter", () => { l.style.opacity = "1"; });
    l.addEventListener("mouseleave", () => { l.style.opacity = ".55"; });
    const c = doc.createElement("input");
    c.type = "checkbox";
    c.checked = reglageActif(stockage);
    c.addEventListener("change", () => { try { stockage.setItem(CLE_REGLAGE, c.checked ? "1" : "0"); } catch (e) {} });
    l.appendChild(c);
    l.appendChild(doc.createTextNode(" " + trad("Rechercher les mises à jour automatiquement (contacte GitHub)")));
    doc.body.appendChild(l);
    return l;
  }

  // Fichier hors ligne : réglage, puis vérification
  async function lancerHorsLigne(env) {
    afficherReglage(env.document, env.trad, env.stockage);
    const info = await chercher({
      horsLigne: true, enLigne: env.enLigne, actif: reglageActif(env.stockage), version: env.version, fetch: env.fetch,
    });
    if (info) afficherRelease(env.document, env.trad, info);
    return info;
  }

  const api = { analyser, comparer, reglageActif, chercher, afficherRelease, afficherReglage, lancerHorsLigne, CLE_REGLAGE };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

  // ---------- Navigateur ----------
  if (!racine.document || !racine.trad) return;
  const demarrer = () => {
    if (!/^\d+\.\d+\.\d+$/.test(VERSION_APP)) return; // script non construit par construire.py
    let st = null;
    try { st = racine.localStorage; } catch (e) {}
    if (!st) st = { getItem: () => null, setItem: () => {} };
    lancerHorsLigne({ document: racine.document, trad: racine.trad, stockage: st, version: VERSION_APP, enLigne: racine.navigator.onLine !== false, fetch: racine.fetch.bind(racine) });
  };
  if (racine.document.readyState === "complete") demarrer(); else racine.addEventListener("load", demarrer);
})(typeof window !== "undefined" ? window : {});
