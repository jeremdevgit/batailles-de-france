# Historique des versions

## 1.2.0 — 2026-12-11 — Avis de mise à jour

- **Avis de mise à jour du fichier hors ligne** (`maj.js`). À l'ouverture, si l'on est en ligne et si le réglage « Rechercher les mises à jour automatiquement » (en bas de page, activé par défaut, enregistré dans le navigateur) est actif, une requête vers `api.github.com/repos/jeremdevgit/batailles-de-france/releases/latest` ; si la version publiée est plus récente, un bandeau avec un lien vers la release. Rien n'est remplacé automatiquement, aucune donnée n'est envoyée, la réponse est validée et affichée en texte brut. Seule la CSP du fichier hors ligne ajoute `https://api.github.com` à `connect-src`. Textes en 8 langues, tests de comparaison de versions et d'affichage. La version en ligne, servie par le serveur du jeu, est toujours à jour au rechargement : elle ne change pas.
- Dernière installation manuelle : les fichiers hors ligne déjà téléchargés ne contiennent pas ce système.

### English

- **Update notice in the offline file** (`maj.js`). On opening, if online and the "Check for updates automatically" setting (bottom of the page, on by default, stored in the browser) is on, one request to `api.github.com/repos/jeremdevgit/batailles-de-france/releases/latest`; if the published version is newer, a banner with a link to the release. Nothing is replaced automatically, no data is sent, the response is validated and shown as plain text. Only the offline file's CSP adds `https://api.github.com` to `connect-src`. Texts in 8 languages, tests for version comparison and display. The online version, served by the game server, is always current on reload and is unchanged.
- Last manual install: offline files already downloaded do not contain this system.

## 1.1.3 — 2026-12-03 — Maintenance

- Mise à jour des dépendances du serveur : `fastapi` 0.165 et `uvicorn` 0.55 ; le Dockerfile n'ignore plus les échecs de construction (PR #10). Aucune nouvelle fonctionnalité.
- Server dependency maintenance: `fastapi` 0.165 and `uvicorn` 0.55; the Dockerfile no longer ignores build failures (PR #10). No new features.

## 1.1.2 — 2026-11-08 — Sécurité / Security

- Limite le nombre d'identités actives du classement à 5 000 et refuse temporairement les nouvelles au-delà, pour protéger le serveur contre l'épuisement mémoire.
- Cap active leaderboard writer identities at 5,000 and temporarily refuse new ones beyond that limit to protect the server from memory exhaustion.

## 1.1.1 — 2026-11-07 — Sécurité / Security

- Chargeur de traductions à chemins constants ; dictionnaires réseau sans prototype ; contrôle des ressources HTML avec HTMLParser.
- Use constant translation paths and prototype-free network dictionaries; parse offline HTML resources structurally.
- Le build Docker échoue désormais si les mises à jour système, les dépendances Python ou la préparation des droits échouent. Seule la désinstallation optionnelle des outils de packaging tolère un échec.
- Docker builds now fail when system updates, Python dependencies or permission setup fail. Only optional packaging-tool removal tolerates errors.
- Le jeu hors ligne ne change pas. / The offline game is unchanged.


## 1.1.0 — 2026-11-06

**English**

- **8 languages**: English, French, Spanish, German, Italian, Portuguese, Chinese and Japanese, picked automatically from the browser, with a menu on the home screen.
- Online games: shared messages (log, banners, end of game) are sent as templates and shown to each player in their own language.
- Numbers formatted for the chosen language; translations loaded one language at a time (about 90 KB) on the server version, all included in the offline file.

**Français**

- **8 langues** : français, anglais, espagnol, allemand, italien, portugais, chinois et japonais, choisies selon le navigateur, avec un menu sur l'écran d'accueil.
- Parties en ligne : les messages partagés (journal, bannières, fin de partie) voyagent sous forme de modèles et s'affichent dans la langue de chaque joueur.
- Nombres affichés selon la langue choisie ; une seule langue chargée à la fois (environ 90 Ko) sur la version serveur, toutes incluses dans le fichier hors ligne.

## 2026-11-05 — Publication open source

- Écran d'accueil : « Créé par jeremdevgit » et liens vers les autres logiciels de l'auteur.
- Code publié sous licence GNU GPL v3 ou ultérieure.
- Sécurité : le texte venant des autres joueurs (carte de l'hôte, commandes, carte importée dans l'éditeur, cartes enregistrées) est neutralisé avant tout affichage ; le pseudo du classement est aussi nettoyé côté serveur.
- Sécurité : l'adresse réelle des joueurs n'est acceptée que des proxys déclarés (`FORWARDED_ALLOW_IPS`) ; requêtes trop volumineuses refusées avant lecture ; liste anti-abus purgée régulièrement ; en-têtes de sécurité (CSP stricte, anti-iframe, nosniff) envoyés par le serveur.
- Polices embarquées : plus aucune requête vers un service tiers.
- Version hors ligne reconstructible avec `construire.py`, script autorisé par son empreinte SHA-256.
- Réglages par variables d'environnement, image Docker et `docker-compose.yml` génériques.

## Batailles de France — 2026-10-27

- Le jeu s'étend à 5 villes : Lyon, Paris, Marseille, Bordeaux et Strasbourg.
- Nouveau mode classé : recherche automatique d'un adversaire, rangs de Recrue à Maréchal et classement des joueurs.
- Parties en ligne à 2 contre 2, avec votes pour la vitesse et la pause.
- Interface repensée pour téléphone et tablette.
- Version hors ligne à télécharger.

## Première version (nom d'origine : Bataille de Lyon) — 2026-10-18

- Mise en ligne du jeu, ouvert à tous sans compte.
- Parties en ligne entre amis grâce à un code à 5 caractères.
