// Export statique pour GitHub Pages → dossier out/
// Usage : npm run build:pages   (REPO=lsc-auto par défaut)
//
// GitHub Pages ne sert que des fichiers : les routes API (paiement Stripe, disponibilités) et le proxy
// de langue sont mis de côté pendant le build, et la réservation tourne en mode démo dans le navigateur.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const REPO = process.env.REPO || 'lsc-auto';
const OWNER = process.env.OWNER || 'justinsou';
const BASE = `/${REPO}`;
const HOLD = path.join(ROOT, '.pages-build-hold');

// Fichiers serveur à écarter temporairement (incompatibles avec output: 'export')
const SERVER_ONLY = ['app/api', 'proxy.ts'];
const moved = [];

function restore() {
  for (const rel of moved.splice(0)) renameSync(path.join(HOLD, rel), path.join(ROOT, rel));
}

if (existsSync(HOLD)) {
  console.error(`Le dossier ${HOLD} existe déjà : un build précédent a été interrompu. Remettez son contenu en place avant de relancer.`);
  process.exit(1);
}

try {
  mkdirSync(path.join(HOLD, 'app'), { recursive: true });
  for (const rel of SERVER_ONLY) {
    if (!existsSync(path.join(ROOT, rel))) continue;
    renameSync(path.join(ROOT, rel), path.join(HOLD, rel));
    moved.push(rel);
  }

  execSync('npx next build', {
    cwd: ROOT,
    stdio: 'inherit',
    env: {
      ...process.env,
      STATIC_EXPORT: '1',
      NEXT_PUBLIC_STATIC_DEMO: '1',
      NEXT_PUBLIC_BASE_PATH: BASE,
      NEXT_PUBLIC_SITE_URL: `https://${OWNER}.github.io${BASE}`,
    },
  });
} finally {
  restore();
  execSync(`rm -rf "${HOLD}"`);
}

const OUT = path.join(ROOT, 'out');

// Racine : redirige vers /fr/ ou /en/ selon la langue du navigateur (le proxy ne tourne pas sur Pages)
writeFileSync(
  path.join(OUT, 'index.html'),
  `<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<title>LSC Auto</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<script>
  var l = (navigator.languages && navigator.languages[0]) || navigator.language || 'fr';
  location.replace('${BASE}/' + (/^en/i.test(l) ? 'en' : 'fr') + '/');
</script>
<noscript><meta http-equiv="refresh" content="0; url=${BASE}/fr/"></noscript>
</head>
<body style="background:#07111F"><a href="${BASE}/fr/" style="color:#fff">LSC Auto</a></body>
</html>
`
);

// Sans ce fichier, GitHub Pages (Jekyll) ignore le dossier _next/
writeFileSync(path.join(OUT, '.nojekyll'), '');

console.log(`\nExport prêt dans out/ — servi sur https://${OWNER}.github.io${BASE}/`);
