// Réglages de build. La version GitHub Pages (scripts/build-pages.mjs) est un export statique :
// pas de serveur, donc pas d'API ni de paiement réel — la réservation tourne en mode démo.

/** Préfixe d'URL quand le site est servi dans un sous-dossier (ex. « /lsc-auto » sur GitHub Pages). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** Vrai pour l'export statique de démonstration (aucune API disponible). */
export const STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_DEMO === '1';

/** Chemin d'un fichier de /public, préfixé du sous-dossier si besoin (next/image ne le fait pas en mode non optimisé). */
export const asset = (path: string) => `${BASE_PATH}${path}`;
