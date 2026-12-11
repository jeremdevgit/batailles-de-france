# SPDX-License-Identifier: GPL-3.0-or-later — Copyright (C) 2026 jeremdevgit
import unittest
from verifier_ressources import ressources_non_integrees

class OfflineResources(unittest.TestCase):
    def test_external_scripts_in_all_tag_spellings(self):
        for html in ['<SCRIPT src="missing.js"></SCRIPT>', '<script type="text/javascript" src="missing.js"></script>', '<ScRiPt src="missing.js"></script\t\n bar>']:
            self.assertEqual(ressources_non_integrees(html), ['missing.js'])
    def test_inline_script_is_not_reinterpreted_as_html(self):
        self.assertEqual(ressources_non_integrees('<SCRIPT>const demo = \'<img src="not-a-resource.png">\';</SCRIPT>'), [])
    def test_css_and_image_resources(self):
        self.assertEqual(ressources_non_integrees('<IMG SRC="missing.png"><style>body{background:URL("missing.svg")}</style>'), ['missing.png', 'missing.svg'])
        self.assertEqual(ressources_non_integrees('<img src="data:image/png;base64,AA"><style>@font-face{src:url(data:font/woff2;base64,AA)}</style>'), [])

class OfflineBuild(unittest.TestCase):
    def test_csp_et_avis_de_mise_a_jour(self):
        import re, pathlib, subprocess, sys
        racine = pathlib.Path(__file__).resolve().parent.parent
        subprocess.run([sys.executable, "construire.py"], cwd=racine, check=True, capture_output=True)
        html = (racine / "dist" / "Batailles-de-France-hors-ligne.html").read_text(encoding="utf-8")
        self.assertIn("connect-src https://api.github.com;", html)
        self.assertEqual(html.count("https://api.github.com"), 2)  # CSP + adresse de maj.js
        self.assertRegex(html, r'const VERSION_APP = "\d+\.\d+\.\d+";')
        self.assertNotIn("@@VERSION@@", html)

    def test_version_demandee_differente_du_changelog(self):
        import os, pathlib, subprocess, sys
        racine = pathlib.Path(__file__).resolve().parent.parent
        r = subprocess.run([sys.executable, "construire.py"], cwd=racine, capture_output=True, env={**os.environ, "VERSION": "0.0.1"})
        self.assertNotEqual(r.returncode, 0)

if __name__ == '__main__':
    unittest.main()
