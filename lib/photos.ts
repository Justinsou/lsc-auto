// Photos provisoires — À REMPLACER par de vraies photos du garage et de Lohan quand elles existent.
// Unsplash (licence Unsplash, gratuite) et Wikimedia Commons (licences libres).
import { asset } from './env';

const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=2400&q=80`;

export const PHOTOS = {
  hero: { src: unsplash('photo-1486006920555-c77dcf18193c'), credit: 'Logan Meis / Unsplash' },
  pont: { src: unsplash('photo-1613214150132-9606e332d68e'), credit: 'Benjamin Brunner / Unsplash' },
  amortisseur: { src: asset('/images/amortisseur.jpg'), credit: 'Shixart1985 / Wikimedia Commons (CC BY 2.0)' },
  frein: { src: asset('/images/frein.jpg'), credit: '4300streetcar / Wikimedia Commons (CC BY 4.0)' },
} as const;

export const PHOTO_CREDITS = Object.values(PHOTOS)
  .map((p) => p.credit)
  .join(' · ');
