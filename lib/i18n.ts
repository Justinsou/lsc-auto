import fr, { type Dict } from '@/messages/fr';
import en from '@/messages/en';

export const LOCALES = ['fr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fr';

export const isLocale = (v: unknown): v is Locale => typeof v === 'string' && (LOCALES as readonly string[]).includes(v);

const DICTS: Record<Locale, Dict> = { fr, en };
export const getDict = (locale: Locale) => DICTS[locale];

/** Remplace {cle} dans une chaîne. */
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));

export type { Dict };
