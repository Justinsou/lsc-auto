import type { IconName } from '@/components/icons-data';

export type ServiceId = 'inspection' | 'carrosserie' | 'freins';

export type Service = {
  id: ServiceId;
  icon: IconName;
  durationMin: number;
  /** Prix « à partir de », en dollars. null = sur estimation. À CONFIRMER. */
  priceFrom: number | null;
  /** Dépôt obligatoire en cents CAD, déduit de la facture. À CONFIRMER. */
  depositCents: number;
};

export const SERVICES: Record<ServiceId, Service> = {
  inspection: { id: 'inspection', icon: 'loupe', durationMin: 90, priceFrom: 149, depositCents: 4000 },
  carrosserie: { id: 'carrosserie', icon: 'peinture', durationMin: 60, priceFrom: null, depositCents: 10000 },
  freins: { id: 'freins', icon: 'frein', durationMin: 120, priceFrom: 129, depositCents: 6000 },
};

export const SERVICE_IDS = Object.keys(SERVICES) as ServiceId[];

export const isServiceId = (v: unknown): v is ServiceId =>
  typeof v === 'string' && (SERVICE_IDS as string[]).includes(v);

export const money = (cents: number, locale: string) =>
  new Intl.NumberFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
