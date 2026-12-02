// Informations de l'entreprise — À CONFIRMER avec Lohan avant la mise en ligne.
// Tout ce qui est marqué `assumed: true` est une valeur provisoire.
export const SITE = {
  name: 'LSC Auto',
  owner: 'Lohan Sauvageau Chatelais',
  city: 'Montréal',
  // Quartier / rue sans numéro civique (à confirmer)
  area: 'Montréal, QC',
  // Contact provisoire (à remplacer par les vraies coordonnées)
  email: 'bonjour@lscauto.example',
  phone: null as string | null,
  timezone: 'America/Toronto',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  assumed: true,
} as const;

// Heures d'ouverture (0 = dimanche). Format 24 h, heure de Montréal. À CONFIRMER.
export const HOURS: Record<number, { open: string; close: string } | null> = {
  0: null,
  1: { open: '08:00', close: '17:00' },
  2: { open: '08:00', close: '17:00' },
  3: { open: '08:00', close: '17:00' },
  4: { open: '08:00', close: '17:00' },
  5: { open: '08:00', close: '17:00' },
  6: { open: '09:00', close: '13:00' },
};

export const BOOKING = {
  slotStepMin: 30,
  minDaysAhead: 1, // pas de réservation le jour même
  maxDaysAhead: 60,
  holdMinutes: 30, // durée de réservation temporaire pendant le paiement (minimum Stripe : 30 min)
  freeCancelHours: 24,
} as const;
