import { asset } from './env';

// Travaux de carrosserie réels de LSC Auto (photos fournies par le garage, format 3:4).
export type Project = {
  id: string;
  before: string;
  after: string;
  /** Point focal (object-position), utile seulement quand une photo n'est pas au format 3:4 */
  focus: string;
  label: { fr: string; en: string };
};

const p = (id: string, fr: string, en: string, focus = '50% 50%'): Project => ({
  id,
  before: asset(`/images/avant-apres/${id}-avant.jpg`),
  after: asset(`/images/avant-apres/${id}-apres.jpg`),
  focus,
  label: { fr, en },
});

export const PROJECTS: Project[] = [
  p('aile-arriere', 'Rouille perforante, aile arrière', 'Rusted-through rear quarter panel'),
  p('noire-arriere', 'Rouille et rayures, aile arrière', 'Rust and scratches, rear quarter'),
  p('jante', 'Jante éraflée, remise à neuf', 'Curb-rashed rim refinished'),
  p('seuil', 'Seuil de porte rouillé', 'Rusty door sill'),
  // Photo « avant » en paysage : recadrée sur la jonction aile / bas de caisse
  p('noire-avant', 'Rouille du bas de caisse', 'Rocker panel rust', '72% 50%'),
];
