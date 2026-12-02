import type { Locale } from './i18n';

const tag = (l: Locale) => (l === 'fr' ? 'fr-CA' : 'en-CA');

export function fmtDate(date: string, locale: Locale, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) {
  const s = new Intl.DateTimeFormat(tag(locale), { ...opts, timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function fmtTime(time: string, locale: Locale) {
  const [h, m] = time.split(':').map(Number);
  if (locale === 'fr') return `${h} h ${m ? String(m).padStart(2, '0') : ''}`.trim();
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export function fmtDuration(min: number, locale: Locale) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (locale === 'fr') return h ? `${h} h${m ? ' ' + String(m).padStart(2, '0') : ''}` : `${m} min`;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}
