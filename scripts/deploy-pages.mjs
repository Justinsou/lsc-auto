// Publie le dossier out/ sur la branche gh-pages du dépôt (GitHub Pages sert cette branche).
// Usage : npm run deploy:pages   (construit d'abord l'export statique)
import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const OUT = path.join(ROOT, 'out');
const run = (cmd, cwd = OUT) => execSync(cmd, { cwd, stdio: 'inherit' });

if (!existsSync(path.join(OUT, 'index.html'))) {
  console.error('Aucun export dans out/ : lancez d’abord npm run build:pages.');
  process.exit(1);
}

const remote = execSync('git remote get-url origin', { cwd: ROOT }).toString().trim();
const sha = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim();

// Dépôt jetable dans out/ : un seul commit, poussé en force sur gh-pages
rmSync(path.join(OUT, '.git'), { recursive: true, force: true });
run('git init -q -b gh-pages');
run('git add -A');
run(`git commit -q -m "Déploiement GitHub Pages (${sha})"`);
run(`git push -f "${remote}" gh-pages`);
rmSync(path.join(OUT, '.git'), { recursive: true, force: true });

console.log('\nPublié sur la branche gh-pages.');
