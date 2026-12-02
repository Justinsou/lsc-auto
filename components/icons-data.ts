// Icônes LSC Auto — grille 24 px, trait 2 px (base : scripts/build-icons.mjs)
export const ICONS = {
  "coche": "<path d=\"M4 12.5L9.5 18L20 6\"/>",
  "case": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M8 12.5L11 15.5L16.5 9\"/>",
  "rapport": "<path d=\"M6 3H15L19 7V21H6Z\"/><path d=\"M15 3V7H19\"/><path d=\"M9 12H16M9 16H16\"/>",
  "photo": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M8 7L9.5 4H14.5L16 7\"/><circle cx=\"12\" cy=\"13.5\" r=\"3.5\"/>",
  "loupe": "<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"M15.5 15.5L21 21\"/>",
  "regle": "<rect x=\"2.5\" y=\"8\" width=\"19\" height=\"8\" rx=\"1\"/><path d=\"M6 8V12M10 8V11M14 8V12M18 8V11\"/>",
  "frein": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/><circle cx=\"12\" cy=\"6.5\" r=\"1\"/><circle cx=\"17.5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"17.5\" r=\"1\"/><circle cx=\"6.5\" cy=\"12\" r=\"1\"/>",
  "suspension": "<path d=\"M12 2V5L7 7.5L17 10.5L7 13.5L17 16.5L12 19V22\"/>",
  "carrosserie": "<path d=\"M4 18V8C4 6 5 5 7 5H17C19 5 20 6 20 8V18Z\"/><path d=\"M9 13C10 11 14 11 15 13\"/>",
  "peinture": "<path d=\"M12 3C12 3 5 11 5 15A7 7 0 0 0 19 15C19 11 12 3 12 3Z\"/>",
  "calendrier": "<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2\"/><path d=\"M3.5 10H20.5M8 3V7M16 3V7\"/>",
  "telephone": "<path d=\"M5 3H9L11 8L8.5 9.5C9.7 12 12 14.3 14.5 15.5L16 13L21 15V19C21 20 20 21 19 21C10 21 3 14 3 5C3 4 4 3 5 3Z\"/>",
  "lieu": "<path d=\"M12 21C12 21 5 14.5 5 9.5A7 7 0 0 1 19 9.5C19 14.5 12 21 12 21Z\"/><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"/>",
  "stylo": "<path d=\"M4 20L5 15L16 4L20 8L9 19Z\"/><path d=\"M14 6L18 10\"/>",
  "alerte": "<path d=\"M12 3L22 20H2Z\"/><path d=\"M12 10V14M12 17V17.5\"/>",
  "heure": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7V12L15.5 14\"/>",
  "moteur": "<path d=\"M4 9H7L9 7H14L16 9H19V16H16L14 18H9L7 16H4Z\"/><path d=\"M2 11V14M22 11V14\"/>",
  "bouclier": "<path d=\"M12 3L20 6V12C20 16.5 16.5 20 12 21C7.5 20 4 16.5 4 12V6Z\"/><path d=\"M8.5 12L11 14.5L15.5 9.5\"/>",
  "fleche": "<path d=\"M5 12H19M13 6L19 12L13 18\"/>",
  "plus": "<path d=\"M12 5V19M5 12H19\"/>",
  "carte": "<rect x=\"3\" y=\"6\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M3 10H21M7 15H11\"/>",
  "diagnostic": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M6 11H9L10.5 8L13 14L14.5 11H18M9 21H15M12 17V21\"/>",
  "route": "<path d=\"M8 3L5 21M16 3L19 21M12 4V7M12 10V13M12 16V20\"/>",
  "pneu": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"4.5\"/><path d=\"M12 3V7.5M12 16.5V21M3 12H7.5M16.5 12H21\"/>"
} as const;
export type IconName = keyof typeof ICONS;
