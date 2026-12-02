import Link from 'next/link';
import { Monogram } from '@/components/brand/Monogram';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { fmtDate, fmtDuration, fmtTime } from '@/lib/format';
import type { Dict, Locale } from '@/lib/i18n';
import { money, type ServiceId } from '@/lib/services';

export type ConfirmationDetails = {
  serviceId: ServiceId;
  durationMin: number;
  date: string;
  time: string;
  depositCents: number;
  ref: string;
  demo: boolean;
};

export type ConfirmationState = { kind: 'confirmed'; details: ConfirmationDetails } | { kind: 'pending' } | { kind: 'missing' };

/** Affichage de la confirmation, partagé par la version serveur (Stripe) et la démo statique. */
export function ConfirmationView({ t, locale, state }: { t: Dict; locale: Locale; state: ConfirmationState }) {
  const c = t.confirmation;
  const names: Record<ServiceId, string> = {
    inspection: t.inspection.priceLabel,
    carrosserie: t.services.items.carrosserie.title,
    freins: t.services.items.freins.title,
  };

  return (
    <main id="contenu" className="relative min-h-[100svh] overflow-hidden bg-navy-900 pb-24 pt-36 text-white sm:pt-44" data-theme="dark">
      <div className="pointer-events-none absolute -right-20 top-24 opacity-[0.06]">
        <Monogram className="h-[620px] w-auto" color="#FFFFFF" draw title="" />
      </div>
      <div className="wrap relative max-w-4xl">
        {state.kind === 'confirmed' ? (
          <>
            <SplitReveal as="h1" lines={[c.title]} className="h-display text-[clamp(3rem,8vw,7rem)] leading-[0.92]" />
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/70">{state.details.demo ? c.demoBody : c.body}</p>

            <dl className="mt-12 grid gap-px overflow-hidden rounded-[24px] bg-white/10 sm:grid-cols-2">
              {[
                [t.booking.service, `${names[state.details.serviceId]} · ${fmtDuration(state.details.durationMin, locale)}`],
                [t.booking.when, `${fmtDate(state.details.date, locale)} · ${fmtTime(state.details.time, locale)}`],
                [t.booking.deposit, money(state.details.depositCents, locale)],
                [c.ref, state.details.ref],
              ].map(([k, v]) => (
                <div key={k} className="bg-navy-900/80 p-6">
                  <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ice">{k}</dt>
                  <dd className="mt-2 text-[17px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 max-w-xl text-[15px] text-white/70">{c.bring}</p>
          </>
        ) : (
          <>
            <SplitReveal as="h1" lines={[state.kind === 'pending' ? c.pendingTitle : c.notFoundTitle]} className="h-display text-[clamp(2.6rem,6vw,5.4rem)] leading-[0.95]" />
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/70">{state.kind === 'pending' ? c.pendingBody : c.notFoundBody}</p>
          </>
        )}

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link href={`/${locale}`} className="btn btn-light">
            {c.home}
          </Link>
          <Link href={`/${locale}/reserver`} className="btn btn-ghost-light">
            {c.again}
          </Link>
        </div>
      </div>
    </main>
  );
}
