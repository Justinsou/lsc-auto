import Stripe from 'stripe';

let client: Stripe | null = null;

/** Client Stripe, ou null si aucune clé n'est configurée (mode démo). */
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}

export const isDemoMode = () => !process.env.STRIPE_SECRET_KEY;
