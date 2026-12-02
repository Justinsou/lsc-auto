// Monogramme LSC Auto — lettres L, S, C en diagonale, chevauchées façon monogramme entrelacé.
// Glyphes vectorisés depuis une serif haut contraste (aucune police requise pour afficher le logo).
// Usage : node scripts/build-monogram.mjs [--preview]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';

const require = createRequire(import.meta.url);
const ROOT = new URL('..', import.meta.url).pathname;
const OUT = ROOT + 'public/brand/';
mkdirSync(OUT, { recursive: true });

const NAVY = '#0A1A33';
const WHITE = '#FFFFFF';
const ICE = '#9DBBF2';

const FONT_FILE = require.resolve('@fontsource/bodoni-moda/files/bodoni-moda-latin-700-normal.woff');
const buf = readFileSync(FONT_FILE);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

// Réglages du monogramme
const SIZE = 200;          // taille de police (unités SVG)
const SCALE_X = 0.74;      // condensation horizontale
const STEP_X = 0.66;       // avance horizontale entre lettres (× largeur de la lettre précédente)
const STEP_Y = 0.24;       // décalage vertical entre lettres (× hauteur de capitale)
const Z = { L: 3, S: 2, C: 1 }; // ordre d'empilement (plus grand = dessus)
const GAP = 5.5;           // liseré « knockout » autour des lettres posées par-dessus
const PAD = 14;

const f = (n) => Math.round(n * 100) / 100;
const capH = (font.tables.os2.sCapHeight || font.unitsPerEm * 0.7) * (SIZE / font.unitsPerEm);

function glyphPath(ch, x, y) {
  // y = ligne de base
  const p = font.getPath(ch, 0, 0, SIZE);
  // condensation : on transforme les commandes
  for (const c of p.commands) {
    for (const k of ['x', 'x1', 'x2']) if (k in c) c[k] = c[k] * SCALE_X + x;
    for (const k of ['y', 'y1', 'y2']) if (k in c) c[k] = c[k] + y;
  }
  const bb = p.getBoundingBox();
  return { d: p.toPathData(2), bb };
}

function layout() {
  const letters = [];
  let x = 0;
  let y = capH; // baseline de la première lettre
  for (const ch of ['L', 'S', 'C']) {
    const g = glyphPath(ch, x, y);
    letters.push({ ch, ...g });
    const w = g.bb.x2 - g.bb.x1;
    x = g.bb.x1 + w * STEP_X;
    y += capH * STEP_Y;
  }
  // boîte englobante globale
  const x1 = Math.min(...letters.map((l) => l.bb.x1));
  const y1 = Math.min(...letters.map((l) => l.bb.y1));
  const x2 = Math.max(...letters.map((l) => l.bb.x2));
  const y2 = Math.max(...letters.map((l) => l.bb.y2));
  return { letters, box: { x1, y1, x2, y2, w: x2 - x1, h: y2 - y1 } };
}

const { letters, box } = layout();
const W = f(box.w + PAD * 2);
const H = f(box.h + PAD * 2);
const tx = f(PAD - box.x1);
const ty = f(PAD - box.y1);

// Chaque lettre i est masquée par le contour élargi des lettres posées après elle → vrai jour transparent.
function monogramGroup(fill, idPrefix) {
  const defs = letters
    .map((l, i) => {
      const later = letters.filter((o) => Z[o.ch] > Z[l.ch]);
      if (!later.length) return '';
      return `<mask id="${idPrefix}m${i}" maskUnits="userSpaceOnUse" x="${f(box.x1 - 20)}" y="${f(box.y1 - 20)}" width="${f(box.w + 40)}" height="${f(box.h + 40)}"><rect x="${f(box.x1 - 20)}" y="${f(box.y1 - 20)}" width="${f(box.w + 40)}" height="${f(box.h + 40)}" fill="#fff"/>${later
        .map((o) => `<path d="${o.d}" fill="#000" stroke="#000" stroke-width="${GAP * 2}" stroke-linejoin="round"/>`)
        .join('')}</mask>`;
    })
    .join('');
  const paths = letters
    .map((l, i) => `<path d="${l.d}" fill="${fill}"${letters.some((o) => Z[o.ch] > Z[l.ch]) ? ` mask="url(#${idPrefix}m${i})"` : ''}/>`)
    .join('');
  return { defs, paths };
}

function svg({ fill, bg, id = 'lsc', title = 'LSC Auto' }) {
  const g = monogramGroup(fill, id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}">
<title>${title}</title>
${bg ? `<rect width="${W}" height="${H}" fill="${bg}"/>` : ''}
<defs>${g.defs}</defs>
<g transform="translate(${tx} ${ty})">${g.paths}</g>
</svg>
`;
}

// Carré pour favicon / icône
function iconSvg({ fill, bg, size = 512, radius = 96 }) {
  const g = monogramGroup(fill, 'ic');
  const s = (size * 0.72) / Math.max(W, H);
  const ox = (size - W * s) / 2;
  const oy = (size - H * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>
<defs>${g.defs}</defs>
<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(s * 1000) / 1000}) translate(${tx} ${ty})">${g.paths}</g>
</svg>
`;
}

// Lockup horizontal : monogramme + « LSC AUTO » en capitales espacées
function lockupSvg({ fill, accent, bg }) {
  const g = monogramGroup(fill, 'lk');
  const textSize = 46;
  const word = font.getPath('LSC AUTO', 0, 0, textSize, { letterSpacing: 0.22 });
  const wbb = word.getBoundingBox();
  const s = 1;
  const gapX = 36;
  const wordX = W + gapX;
  const wordY = H / 2 + (wbb.y2 - wbb.y1) / 2 - wbb.y2;
  for (const c of word.commands) {
    for (const k of ['x', 'x1', 'x2']) if (k in c) c[k] += wordX - wbb.x1;
    for (const k of ['y', 'y1', 'y2']) if (k in c) c[k] += wordY;
  }
  const sub = font.getPath('MÉCANIQUE · MONTRÉAL', 0, 0, 15, { letterSpacing: 0.32 });
  const sbb = sub.getBoundingBox();
  for (const c of sub.commands) {
    for (const k of ['x', 'x1', 'x2']) if (k in c) c[k] += wordX - sbb.x1 + 2;
    for (const k of ['y', 'y1', 'y2']) if (k in c) c[k] += wordY + 34;
  }
  const totalW = f(wordX + (wbb.x2 - wbb.x1) + PAD);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${H}" width="${totalW}" height="${H}" role="img" aria-label="LSC Auto">
<title>LSC Auto</title>
${bg ? `<rect width="${totalW}" height="${H}" fill="${bg}"/>` : ''}
<defs>${g.defs}</defs>
<g transform="translate(${tx} ${ty}) scale(${s})">${g.paths}</g>
<path d="${word.toPathData(2)}" fill="${fill}"/>
<path d="${sub.toPathData(2)}" fill="${accent}"/>
</svg>
`;
}

const files = {
  'lsc-monogram.svg': svg({ fill: NAVY }),
  'lsc-monogram-inverse.svg': svg({ fill: WHITE }),
  'lsc-monogram-on-white.svg': svg({ fill: NAVY, bg: WHITE }),
  'lsc-monogram-on-navy.svg': svg({ fill: WHITE, bg: NAVY }),
  'lsc-lockup.svg': lockupSvg({ fill: NAVY, accent: '#1D4B9C' }),
  'lsc-lockup-inverse.svg': lockupSvg({ fill: WHITE, accent: ICE }),
  'icon.svg': iconSvg({ fill: WHITE, bg: NAVY }),
};
for (const [name, content] of Object.entries(files)) writeFileSync(OUT + name, content);

// Données pour le composant React (tracés bruts, viewBox, transform)
const data = {
  viewBox: `0 0 ${W} ${H}`,
  width: W,
  height: H,
  transform: `translate(${tx} ${ty})`,
  gap: GAP,
  box: { x: f(box.x1 - 20), y: f(box.y1 - 20), w: f(box.w + 40), h: f(box.h + 40) },
  letters: letters.map((l) => ({ ch: l.ch, d: l.d, above: letters.map((o, j) => (Z[o.ch] > Z[l.ch] ? j : -1)).filter((j) => j >= 0) })),
};
mkdirSync(ROOT + 'components/brand', { recursive: true });
writeFileSync(
  ROOT + 'components/brand/monogram-data.ts',
  `// Généré par scripts/build-monogram.mjs — ne pas éditer à la main.\nexport const MONOGRAM = ${JSON.stringify(data, null, 2)} as const;\n`
);

// Aperçus PNG + icônes raster
const { Resvg } = await import('@resvg/resvg-js');
const png = (svgStr, width) => new Resvg(svgStr, { fitTo: { mode: 'width', value: width } }).render().asPng();
writeFileSync(ROOT + 'app/icon.png', png(files['icon.svg'], 512));
writeFileSync(ROOT + 'app/apple-icon.png', png(iconSvg({ fill: WHITE, bg: NAVY, radius: 0 }), 180));
if (process.argv.includes('--preview')) {
  const dir = process.env.PREVIEW_DIR || OUT;
  writeFileSync(dir + '/preview-monogram.png', png(files['lsc-monogram-on-white.svg'], 600));
  writeFileSync(dir + '/preview-lockup.png', png(lockupSvg({ fill: NAVY, accent: '#1D4B9C', bg: WHITE }), 900));
  writeFileSync(dir + '/preview-navy.png', png(files['lsc-monogram-on-navy.svg'], 400));
}
console.log('Monogramme généré :', Object.keys(files).join(', '));
