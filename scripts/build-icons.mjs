// Icônes LSC Auto: grille 24 px, trait 2 px, bouts carrés, jonctions vives.
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT = new URL('../assets/icons/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

export const ICONS = {
  coche: '<path d="M4 12.5L9.5 18L20 6"/>',
  case: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12.5L11 15.5L16.5 9"/>',
  rapport: '<path d="M6 3H15L19 7V21H6Z"/><path d="M15 3V7H19"/><path d="M9 12H16M9 16H16"/>',
  photo: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7L9.5 4H14.5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  regle: '<rect x="2.5" y="8" width="19" height="8" rx="1"/><path d="M6 8V12M10 8V11M14 8V12M18 8V11"/>',
  frein: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="6.5" r="1"/><circle cx="17.5" cy="12" r="1"/><circle cx="12" cy="17.5" r="1"/><circle cx="6.5" cy="12" r="1"/>',
  suspension: '<path d="M12 2V5L7 7.5L17 10.5L7 13.5L17 16.5L12 19V22"/>',
  carrosserie: '<path d="M4 18V8C4 6 5 5 7 5H17C19 5 20 6 20 8V18Z"/><path d="M9 13C10 11 14 11 15 13"/>',
  peinture: '<path d="M12 3C12 3 5 11 5 15A7 7 0 0 0 19 15C19 11 12 3 12 3Z"/>',
  calendrier: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10H20.5M8 3V7M16 3V7"/>',
  telephone: '<path d="M5 3H9L11 8L8.5 9.5C9.7 12 12 14.3 14.5 15.5L16 13L21 15V19C21 20 20 21 19 21C10 21 3 14 3 5C3 4 4 3 5 3Z"/>',
  lieu: '<path d="M12 21C12 21 5 14.5 5 9.5A7 7 0 0 1 19 9.5C19 14.5 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  stylo: '<path d="M4 20L5 15L16 4L20 8L9 19Z"/><path d="M14 6L18 10"/>',
  alerte: '<path d="M12 3L22 20H2Z"/><path d="M12 10V14M12 17V17.5"/>',
  heure: '<circle cx="12" cy="12" r="9"/><path d="M12 7V12L15.5 14"/>',
};
export const svgIcon = (body, color = '#15202B', size = 24) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter">${body}</svg>\n`;

if (process.argv[1] && process.argv[1].endsWith('build-icons.mjs')) {
  for (const [name, body] of Object.entries(ICONS)) writeFileSync(OUT + name + '.svg', svgIcon(body));
  console.log(Object.keys(ICONS).length + ' icônes écrites dans ' + OUT);
}
