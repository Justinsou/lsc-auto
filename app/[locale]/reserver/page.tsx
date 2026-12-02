import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { Footer } from '@/components/layout/Footer';
import { IntroReady } from '@/components/motion/Intro';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { STATIC_DEMO } from '@/lib/env';
import { getDict, isLocale } from '@/lib/i18n';
import { type ServiceId } from '@/lib/services';
import { HOURS } from '@/lib/site';
import { isDemoMode } from '@/lib/stripe';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return { title: t.booking.metaTitle, description: t.meta.description, alternates: { canonical: `/${locale}/reserver` } };
}

// Page statique : le service présélectionné, l'annulation Stripe et la date du jour sont lus dans le navigateur.
export default async function BookingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);

  const names: Record<ServiceId, string> = {
    inspection: t.inspection.priceLabel,
    carrosserie: t.services.items.carrosserie.title,
    freins: t.services.items.freins.title,
  };
  const closedWeekdays = Object.entries(HOURS)
    .filter(([, h]) => h === null)
    .map(([d]) => Number(d));

  return (
    <>
      <IntroReady />
      <main id="contenu">
        <section className="relative overflow-hidden bg-navy-900 pb-16 pt-36 text-white sm:pb-20 sm:pt-44" data-theme="dark">
          <div className="pointer-events-none absolute -top-40 left-1/3 h-[480px] w-[720px] rounded-full bg-navy-600/30 blur-[120px]" />
          <div className="wrap relative">
            <SplitReveal as="h1" lines={[t.booking.title]} className="h-display text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.95]" />
          </div>
        </section>
        <section className="bg-white py-14 text-navy-900 sm:py-20" data-theme="light">
          <div className="wrap">
            <Suspense fallback={<div className="min-h-[640px]" />}>
              <BookingWizard t={t.booking} names={names} locale={locale} closedWeekdays={closedWeekdays} demo={STATIC_DEMO || isDemoMode()} />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer t={t.footer} nav={t.nav} locale={locale} />
    </>
  );
}
