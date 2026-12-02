import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ConfirmationView, type ConfirmationState } from '@/components/booking/ConfirmationView';
import { DemoConfirmation } from '@/components/booking/DemoConfirmation';
import { Footer } from '@/components/layout/Footer';
import { IntroReady } from '@/components/motion/Intro';
import { getBooking, getBySession, updateBooking, type Booking } from '@/lib/bookings';
import { STATIC_DEMO } from '@/lib/env';
import { getDict, isLocale } from '@/lib/i18n';
import { getStripe } from '@/lib/stripe';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDict(locale).confirmation.metaTitle, robots: { index: false } };
}

const confirmed = (b: Booking): ConfirmationState => ({
  kind: 'confirmed',
  details: {
    serviceId: b.serviceId,
    durationMin: b.durationMin,
    date: b.date,
    time: b.time,
    depositCents: b.depositCents,
    ref: b.id.slice(0, 8).toUpperCase(),
    demo: b.demo,
  },
});

async function resolve(sp: Record<string, string | string[] | undefined>): Promise<ConfirmationState> {
  const sessionId = typeof sp.session_id === 'string' ? sp.session_id : null;
  const bookingId = typeof sp.booking === 'string' ? sp.booking : null;

  if (sessionId) {
    const stripe = getStripe();
    const booking = await getBySession(sessionId);
    if (!stripe || !booking) return { kind: 'missing' };
    if (booking.status === 'confirmed') return confirmed(booking);
    // Filet de sécurité si le webhook n'est pas encore arrivé (ou pas configuré) : on vérifie directement chez Stripe.
    const session = await stripe.checkout.sessions.retrieve(sessionId).catch(() => null);
    if (session?.payment_status === 'paid' && session.metadata?.bookingId === booking.id) {
      const updated = await updateBooking(booking.id, { status: 'confirmed', expiresAt: null });
      return updated ? confirmed(updated) : { kind: 'missing' };
    }
    return { kind: 'pending' };
  }

  if (bookingId) {
    const booking = await getBooking(bookingId);
    // Lien direct par identifiant : seulement pour les réservations du mode démo
    if (booking?.demo && booking.status === 'confirmed') return confirmed(booking);
  }
  return { kind: 'missing' };
}

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);

  return (
    <>
      <IntroReady />
      {STATIC_DEMO ? (
        // Export statique : pas de serveur, la confirmation est lue dans l'URL côté navigateur
        <Suspense fallback={<main id="contenu" className="min-h-[100svh] bg-navy-900" />}>
          <DemoConfirmation t={t} locale={locale} />
        </Suspense>
      ) : (
        <ConfirmationView t={t} locale={locale} state={await resolve(await searchParams)} />
      )}
      <Footer t={t.footer} nav={t.nav} locale={locale} />
    </>
  );
}
