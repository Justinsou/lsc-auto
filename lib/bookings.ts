// Stockage des rendez-vous.
// Implémentation fichier JSON (data/bookings.json) : parfaite en local et sur un serveur Node classique.
// Sur un hébergement serverless (Vercel, Netlify), remplacer par une vraie base (Supabase, Postgres, Vercel KV…)
// en gardant la même interface (list / get / create / update).
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { ServiceId } from './services';

export type BookingStatus = 'hold' | 'confirmed' | 'cancelled';

export type Booking = {
  id: string;
  serviceId: ServiceId;
  date: string;
  time: string;
  durationMin: number;
  depositCents: number;
  status: BookingStatus;
  demo: boolean;
  locale: 'fr' | 'en';
  createdAt: string;
  expiresAt: string | null;
  stripeSessionId: string | null;
  customer: { name: string; email: string; phone: string };
  vehicle: { year: string; make: string; model: string; listingUrl: string; notes: string };
};

const FILE = path.join(process.cwd(), 'data', 'bookings.json');
let queue: Promise<unknown> = Promise.resolve();

async function readAll(): Promise<Booking[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8')) as Booking[];
  } catch {
    return [];
  }
}

async function writeAll(list: Booking[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2));
}

/** Sérialise les écritures pour éviter deux réservations simultanées sur le même créneau. */
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

const isActive = (b: Booking, now = Date.now()) =>
  b.status === 'confirmed' || (b.status === 'hold' && !!b.expiresAt && Date.parse(b.expiresAt) > now);

export async function busyOn(date: string) {
  const list = await readAll();
  return list.filter((b) => b.date === date && isActive(b)).map((b) => ({ time: b.time, durationMin: b.durationMin }));
}

export async function getBooking(id: string) {
  return (await readAll()).find((b) => b.id === id) ?? null;
}

export async function getBySession(sessionId: string) {
  return (await readAll()).find((b) => b.stripeSessionId === sessionId) ?? null;
}

/** Crée une réservation si le créneau est encore libre (vérification atomique). */
export function createBooking(
  input: Omit<Booking, 'id' | 'createdAt' | 'status' | 'stripeSessionId'> & { status?: BookingStatus },
  isFree: (busy: { time: string; durationMin: number }[]) => boolean
) {
  return exclusive(async () => {
    const list = await readAll();
    const busy = list.filter((b) => b.date === input.date && isActive(b));
    if (!isFree(busy)) return null;
    const booking: Booking = {
      ...input,
      id: randomUUID(),
      status: input.status ?? 'hold',
      createdAt: new Date().toISOString(),
      stripeSessionId: null,
    };
    list.push(booking);
    await writeAll(list);
    return booking;
  });
}

export function updateBooking(id: string, patch: Partial<Booking>) {
  return exclusive(async () => {
    const list = await readAll();
    const i = list.findIndex((b) => b.id === id);
    if (i === -1) return null;
    list[i] = { ...list[i], ...patch };
    await writeAll(list);
    return list[i];
  });
}
