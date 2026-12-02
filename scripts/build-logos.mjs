// Génère les logos LSC Auto en SVG (traits géométriques, aucune police requise).
// Usage: node scripts/build-logos.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../assets/logo/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const C = {
  encre: '#15202B',
  papier: '#F6F2E9',
  bleu: '#1D4B9C',
  bleuClair: '#9DBBF2',
  nuit: '#101923',
};

const f = (n) => +n.toFixed(2);

// ---------- Alphabet géométrique (lettres tracées, hauteur de capitale H = 4r) ----------
// Chaque lettre retourne { d, adv, padL, padR } avec d relatif à (0,0) = coin haut gauche.
const rad = (deg) => (deg * Math.PI) / 180;
function glyph(ch, H) {
  const r = H / 4;
  switch (ch) {
    case 'L':
      return { d: `M0 0V${H}H${f(1.9 * r)}`, adv: 1.9 * r, padL: 0.35 * r, padR: 0.1 * r };
    case 'S': {
      const rx = 1.5 * r;
      const x1 = rx + rx * Math.cos(rad(-30)), y1 = r + r * Math.sin(rad(-30));
      const x2 = rx + rx * Math.cos(rad(150)), y2 = 3 * r + r * Math.sin(rad(150));
      return { d: `M${f(x1)} ${f(y1)}A${f(rx)} ${f(r)} 0 1 0 ${f(rx)} ${f(2 * r)}A${f(rx)} ${f(r)} 0 1 1 ${f(x2)} ${f(y2)}`, adv: 2 * rx, padL: 0.12 * r, padR: 0.12 * r };
    }
    case 'C': {
      const R = 2 * r;
      const x1 = R + R * Math.cos(rad(-42)), y1 = R + R * Math.sin(rad(-42));
      const x2 = R + R * Math.cos(rad(42)), y2 = R + R * Math.sin(rad(42));
      return { d: `M${f(x1)} ${f(y1)}A${f(R)} ${f(R)} 0 1 0 ${f(x2)} ${f(y2)}`, adv: 2 * R, padL: 0.1 * r, padR: 0.1 * r, cx: R, cy: R, R };
    }
    case 'A': {
      const yb = 0.68 * H, s = (H - yb) / H;
      return { d: `M0 ${H}L${f(1.5 * r)} 0L${f(3 * r)} ${H}M${f(1.5 * r * s)} ${f(yb)}H${f(3 * r - 1.5 * r * s)}`, adv: 3 * r, padL: 0.05 * r, padR: 0.05 * r, miter: true };
    }
    case 'U': {
      const w = 2.6 * r, k = w / 2;
      return { d: `M0 0V${f(H - k)}A${f(k)} ${f(k)} 0 0 0 ${f(w)} ${f(H - k)}V0`, adv: w, padL: 0.35 * r, padR: 0.35 * r };
    }
    case 'T': {
      const w = 2.8 * r;
      return { d: `M0 0H${f(w)}M${f(w / 2)} 0V${H}`, adv: w, padL: 0.1 * r, padR: 0.1 * r };
    }
    case 'O': {
      const R = 2 * r;
      return { d: `M0 ${R}A${R} ${R} 0 1 0 ${2 * R} ${R}A${R} ${R} 0 1 0 0 ${R}Z`, adv: 2 * R, padL: 0.1 * r, padR: 0.1 * r };
    }
    default:
      throw new Error('lettre inconnue ' + ch);
  }
}

// Compose un mot. Retourne { d, width } avec d en coordonnées absolues décalées de (x, y).
function word(text, { x = 0, y = 0, H = 44, sw = 8, extra = 0, loupe = false } = {}) {
  let cursor = 0, d = '', prev = null;
  const parts = [];
  for (const ch of text) {
    const g = glyph(ch, H);
    if (prev) cursor += sw + prev.padR + g.padL + extra;
    // décalage du chemin: on réécrit les coordonnées par translation via transform
    parts.push(`<path d="${g.d}" transform="translate(${f(x + cursor)} ${f(y)})"/>`);
    if (loupe && ch === 'C') {
      // poignée de la loupe: prolonge la borne basse du C le long du rayon à 42°
      const { cx, cy, R } = g;
      const a = rad(42), len = 1.05 * R;
      const ex = cx + R * Math.cos(a), ey = cy + R * Math.sin(a);
      const hx = ex + len * Math.cos(a), hy = ey + len * Math.sin(a);
      parts.push(`<path d="M${f(ex)} ${f(ey)}L${f(hx)} ${f(hy)}" transform="translate(${f(x + cursor)} ${f(y)})" stroke-width="${f(sw * 1.35)}"/>`);
      cursor += len * Math.cos(a) - R * (1 - Math.cos(a)) * 0 ;
    }
    cursor += g.adv;
    prev = g;
  }
  return { svg: parts.join(''), width: cursor, d };
}

const strokeAttrs = (color, sw) =>
  `fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter"`;

// ---------- Symbole L + coche (viewBox 120 x 120) ----------
function symbole({ ink, tick, sw = 14 }) {
  return (
    `<path d="M22 14V98H78" ${strokeAttrs(ink, sw)}/>` +
    `<path d="M44 44L68 68L106 18" ${strokeAttrs(tick, sw)}/>`
  );
}

// Enveloppe SVG
function svg(w, h, body, { title, bg } = {}) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}" role="img" aria-label="${title}">\n` +
    `  <title>${title}</title>\n` +
    (bg ? `  <rect width="${f(w)}" height="${f(h)}" fill="${bg}"/>\n` : '') +
    `  ${body}\n</svg>\n`
  );
}
const g = (attrs, inner) => `<g ${attrs}>${inner}</g>`;
const save = (name, content) => writeFileSync(OUT + name, content);

// ======================== CONCEPT A : « La coche » ========================
// Horizontale: symbole 120 + mot LSC (gras) + AUTO (fin)
function horizontalA({ ink, tick, bg, title, mono }) {
  const H = 44, pad = 20;
  const sym = 120;
  const x0 = pad + sym + 28;
  const base = pad + 120 / 2 + H / 2 - 4; // aligne sur le centre du symbole
  const top = base - H;
  const lsc = word('LSC', { x: x0, y: top, H, sw: 11 });
  const auto = word('AUTO', { x: x0 + lsc.width + 26, y: top, H, sw: 4, extra: 8 });
  const W = x0 + lsc.width + 26 + auto.width + pad;
  const body =
    g(`transform="translate(${pad} ${pad})"`, symbole({ ink, tick: mono ? ink : tick })) +
    g(strokeAttrs(ink, 11), lsc.svg.replace(/stroke-width="[^"]+"/g, '')) +
    g(strokeAttrs(ink, 4), auto.svg);
  return svg(W, 160, body, { title, bg });
}

// Empilée: symbole au-dessus, LSC AUTO centré
function verticalA({ ink, tick, bg, title, mono }) {
  const H = 40;
  const lsc = word('LSC', { H, sw: 10 });
  const auto = word('AUTO', { H, sw: 3.6, extra: 6 });
  const gap = 24;
  const rowW = lsc.width + gap + auto.width;
  const W = Math.max(rowW, 120) + 80;
  const sx = (W - 120) / 2;
  const x0 = (W - rowW) / 2;
  const y0 = 20 + 120 + 28;
  const l2 = word('LSC', { x: x0, y: y0, H, sw: 10 });
  const a2 = word('AUTO', { x: x0 + lsc.width + gap, y: y0, H, sw: 3.6, extra: 6 });
  const body =
    g(`transform="translate(${f(sx)} 20)"`, symbole({ ink, tick: mono ? ink : tick })) +
    g(strokeAttrs(ink, 10), l2.svg) +
    g(strokeAttrs(ink, 3.6), a2.svg);
  return svg(W, y0 + H + 24, body, { title, bg });
}

// Monogramme carré (avatar, favicon): fond encre, L en papier, coche bleu clair
function monogramme({ bg, ink, tick, title, r = 24 }) {
  const body =
    `<rect width="120" height="120" rx="${r}" fill="${bg}"/>` +
    g(`transform="translate(7 13) scale(0.833)"`, symbole({ ink, tick }));
  return svg(120, 120, body, { title });
}

save('A-horizontal.svg', horizontalA({ ink: C.encre, tick: C.bleu, title: 'LSC Auto', mono: false }));
save('A-horizontal-monochrome.svg', horizontalA({ ink: C.encre, tick: C.encre, title: 'LSC Auto', mono: true }));
save('A-horizontal-inverse.svg', horizontalA({ ink: C.papier, tick: C.bleuClair, bg: C.nuit, title: 'LSC Auto', mono: false }));
save('A-empile.svg', verticalA({ ink: C.encre, tick: C.bleu, title: 'LSC Auto', mono: false }));
save('A-empile-inverse.svg', verticalA({ ink: C.papier, tick: C.bleuClair, bg: C.nuit, title: 'LSC Auto', mono: false }));
save('A-monogramme.svg', monogramme({ bg: C.encre, ink: C.papier, tick: C.bleuClair, title: 'LSC Auto, monogramme' }));
save('A-symbole.svg', svg(120, 120, symbole({ ink: C.encre, tick: C.bleu }), { title: 'LSC Auto, symbole' }));
save('A-symbole-monochrome.svg', svg(120, 120, symbole({ ink: C.encre, tick: C.encre }), { title: 'LSC Auto, symbole' }));

// ======================== CONCEPT B : « Le sceau » ========================
function sceau({ ink, tick, bg, title }) {
  const W = 260, Hh = 150;
  const lsc = word('LSC', { H: 52, sw: 12 });
  const x0 = (W - lsc.width) / 2;
  const l = word('LSC', { x: x0, y: 30, H: 52, sw: 12 });
  const auto = word('AUTO', { H: 15, sw: 2.8, extra: 9 });
  const a = word('AUTO', { x: (W - auto.width) / 2, y: 112, H: 15, sw: 2.8, extra: 9 });
  const body =
    `<rect x="4" y="4" width="${W - 8}" height="${Hh - 8}" rx="10" fill="none" stroke="${ink}" stroke-width="5"/>` +
    `<rect x="15" y="15" width="${W - 30}" height="${Hh - 30}" rx="5" fill="none" stroke="${ink}" stroke-width="1.6"/>` +
    g(strokeAttrs(ink, 12), l.svg) +
    `<path d="M44 96H${W / 2 - 16}M${W / 2 + 16} 96H${W - 44}" fill="none" stroke="${ink}" stroke-width="1.6"/>` +
    `<path d="M${W / 2 - 8} 96L${W / 2 - 2} 102L${W / 2 + 9} 88" fill="none" stroke="${tick}" stroke-width="3.2" stroke-linejoin="miter"/>` +
    g(strokeAttrs(ink, 2.8), a.svg);
  return svg(W, Hh, body, { title, bg });
}
save('B-sceau.svg', sceau({ ink: C.encre, tick: C.bleu, title: 'LSC Auto, sceau' }));
save('B-sceau-inverse.svg', sceau({ ink: C.papier, tick: C.bleuClair, bg: C.nuit, title: 'LSC Auto, sceau' }));

// ======================== CONCEPT C : « La loupe » ========================
function loupe({ ink, accent, bg, title }) {
  const H = 56, pad = 24;
  const sw = 8;
  const lsc = word('LSC', { x: pad, y: pad + 6, H, sw, extra: 10, loupe: true });
  const auto = word('AUTO', { x: pad + lsc.width + 46, y: pad + 6, H, sw: 3, extra: 14 });
  const W = pad + lsc.width + 46 + auto.width + pad + 12;
  const body =
    g(strokeAttrs(ink, sw), lsc.svg.replace(/(<path d="M[^"]+" transform="[^"]+" stroke-width="[^"]+"\/>)/, (m) => m.replace('/>', ` stroke="${accent}"/>`))) +
    g(strokeAttrs(ink, 3), auto.svg);
  return svg(W, H + 2 * pad + 28, body, { title, bg });
}
save('C-loupe.svg', loupe({ ink: C.encre, accent: C.bleu, title: 'LSC Auto, loupe' }));
save('C-loupe-inverse.svg', loupe({ ink: C.papier, accent: C.bleuClair, bg: C.nuit, title: 'LSC Auto, loupe' }));

// Monogramme C-loupe seul (avatar du concept C)
{
  const H = 64;
  const c = word("C", { x: 32, y: 32, H, sw: 9, loupe: true });
  const body =
    `<rect width="140" height="140" rx="24" fill="${C.encre}"/>` +
    g(strokeAttrs(C.papier, 9), c.svg.replace(/(<path d="M[^"]+" transform="[^"]+" stroke-width="[^"]+"\/>)/, (m) => m.replace('/>', ` stroke="${C.bleuClair}"/>`)));
  save('C-monogramme.svg', svg(140, 140, body, { title: 'LSC Auto, monogramme loupe' }));
}

console.log('SVG écrits dans', OUT);
