// Génération des créneaux. Tout est manipulé en chaînes locales (heure de Montréal)
// pour éviter les décalages de fuseau : date = 'YYYY-MM-DD', heure = 'HH:MM'.
import { BOOKING, HOURS, SITE } from './site';

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const fromMin = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** Date du jour à Montréal, 'YYYY-MM-DD'. */
export function todayLocal(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SITE.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(date: string, n: number) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const weekday = (date: string) => new Date(date + 'T12:00:00Z').getUTCDay();

export function bookingWindow(now = new Date()) {
  const today = todayLocal(now);
  return { first: addDays(today, BOOKING.minDaysAhead), last: addDays(today, BOOKING.maxDaysAhead) };
}

export function isBookableDay(date: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const { first, last } = bookingWindow(now);
  return date >= first && date <= last && HOURS[weekday(date)] !== null;
}

export type Busy = { time: string; durationMin: number };

/** Créneaux de départ possibles pour une durée donnée, moins les plages occupées. */
export function slotsFor(date: string, durationMin: number, busy: Busy[], now = new Date()) {
  if (!isBookableDay(date, now)) return [];
  const hours = HOURS[weekday(date)]!;
  const open = toMin(hours.open);
  const close = toMin(hours.close);
  const taken = busy.map((b) => [toMin(b.time), toMin(b.time) + b.durationMin] as const);
  const out: string[] = [];
  for (let t = open; t + durationMin <= close; t += BOOKING.slotStepMin) {
    const end = t + durationMin;
    if (taken.some(([s, e]) => t < e && end > s)) continue;
    out.push(fromMin(t));
  }
  return out;
}
