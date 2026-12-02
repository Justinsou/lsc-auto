'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { bookingSchema } from '@/lib/booking-schema';
import { STATIC_DEMO } from '@/lib/env';
import { fmtDate, fmtDuration, fmtTime } from '@/lib/format';
import { fill, type Dict, type Locale } from '@/lib/i18n';
import { bookingWindow, slotsFor } from '@/lib/schedule';
import { isServiceId, money, SERVICE_IDS, SERVICES, type ServiceId } from '@/lib/services';
import { Calendar } from './Calendar';

type Props = {
  t: Dict['booking'];
  names: Record<ServiceId, string>;
  locale: Locale;
  closedWeekdays: number[];
  demo: boolean;
};

type Errors = Record<string, string>;
const EASE = [0.22, 1, 0.36, 1] as const;

// Rendu côté navigateur uniquement (sous <Suspense>) : lit l'URL et la date du jour du visiteur.
export function BookingWizard({ t, names, locale, closedWeekdays, demo }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const qService = params.get('service');
  const initialService = isServiceId(qService) ? qService : null;
  const releaseId = params.get('cancelled') === '1' ? params.get('booking') : null;
  const cancelled = !!releaseId;
  const win = useMemo(() => bookingWindow(), []);
  const [step, setStep] = useState(initialService ? 1 : 0);
  const [dir, setDir] = useState(1);
  const [serviceId, setServiceId] = useState<ServiceId>(initialService ?? 'inspection');
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', year: '', make: '', model: '', listingUrl: '', notes: '' });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<string | null>(cancelled ? t.cancelled : null);
  const [reload, setReload] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);

  // Paiement annulé : on libère tout de suite le créneau retenu
  useEffect(() => {
    if (!releaseId || STATIC_DEMO) return;
    fetch('/api/release', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: releaseId }) }).catch(() => {});
    window.history.replaceState(null, '', window.location.pathname + `?service=${initialService ?? 'inspection'}`);
  }, [releaseId, initialService]);

  const svc = SERVICES[serviceId];
  const deposit = money(svc.depositCents, locale);

  // Charge les créneaux à chaque changement de service ou de date
  useEffect(() => {
    if (!date) return setSlots(null);
    // Démo statique : pas d'API, on calcule les créneaux localement (aucune réservation existante)
    if (STATIC_DEMO) {
      const s = slotsFor(date, SERVICES[serviceId].durationMin, []);
      setSlots(s);
      setTime((cur) => (cur && s.includes(cur) ? cur : null));
      return;
    }
    const ctrl = new AbortController();
    setLoadingSlots(true);
    fetch(`/api/availability?service=${serviceId}&date=${date}`, { signal: ctrl.signal, cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { slots: string[] }) => {
        setSlots(d.slots);
        setTime((cur) => (cur && d.slots.includes(cur) ? cur : null));
      })
      .catch(() => {})
      .finally(() => setLoadingSlots(false));
    return () => ctrl.abort();
  }, [date, serviceId, reload]);

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    setErrors({});
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const payload = useMemo(
    () => ({
      serviceId,
      date: date ?? '',
      time: time ?? '',
      locale,
      customer: { name: form.name, email: form.email, phone: form.phone },
      vehicle: { year: form.year, make: form.make, model: form.model, listingUrl: form.listingUrl, notes: form.notes },
      consent: consent as true,
    }),
    [serviceId, date, time, locale, form, consent]
  );

  const validate = (scope: 'details' | 'all') => {
    const res = bookingSchema.safeParse(payload);
    if (res.success) return {};
    const errs: Errors = {};
    for (const issue of res.error.issues) {
      const key = String(issue.path[issue.path.length - 1]);
      const isDetail = issue.path[0] === 'customer' || issue.path[0] === 'vehicle';
      if (scope === 'details' && !isDetail) continue;
      if (!errs[key]) errs[key] = (t.errors as Record<string, string>)[issue.message] ?? t.errors.generic;
    }
    return errs;
  };

  const next = () => {
    if (step === 1 && (!date || !time)) return setErrors({ slot: t.pickFirst });
    if (step === 2) {
      const errs = validate('details');
      if (Object.keys(errs).length) {
        setErrors(errs);
        document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
        return;
      }
    }
    go(step + 1);
  };

  const pay = async () => {
    const errs = validate('all');
    if (Object.keys(errs).length) return setErrors(errs);
    setSubmitting(true);
    setBanner(null);
    if (STATIC_DEMO) {
      // Démo statique : aucune donnée personnelle dans l'URL, seulement le service et le créneau
      router.push(`/${locale}/reserver/confirmation/?demo=1&service=${serviceId}&date=${date}&time=${time}`);
      return;
    }
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const d = (await r.json()) as { url?: string; error?: string };
      if (r.ok && d.url) {
        window.location.assign(d.url);
        return;
      }
      if (d.error === 'slotTaken') {
        setTime(null);
        setSlots(null);
        setReload((r) => r + 1);
        go(1);
        setBanner(t.errors.slotTaken);
      } else setBanner(t.errors.generic);
    } catch {
      setBanner(t.errors.generic);
    }
    setSubmitting(false);
  };

  const field = (key: keyof typeof form, label: string, { className: wrapClass, ...props }: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={wrapClass}>
      <label htmlFor={`f-${key}`} className="mb-2 block text-[14px] font-medium text-navy-800">
        {label}
      </label>
      <input
        id={`f-${key}`}
        className="field"
        value={form[key]}
        onChange={(e) => {
          setForm((f) => ({ ...f, [key]: e.target.value }));
          if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
        }}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `e-${key}` : undefined}
        {...props}
      />
      {errors[key] && (
        <p id={`e-${key}`} className="mt-1.5 text-[13px] font-medium text-bad">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <div ref={topRef} className="grid scroll-mt-28 gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-8">
        {/* Progression */}
        <ol className="mb-10 grid grid-cols-4 gap-2" aria-label={locale === 'fr' ? 'Étapes' : 'Steps'}>
          {t.steps.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => i < step && go(i)}
                className="group w-full text-left disabled:cursor-default"
                aria-current={i === step ? 'step' : undefined}
              >
                <span className="block h-1 overflow-hidden rounded-full bg-line">
                  <motion.span className="block h-full rounded-full bg-navy-800" initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.6, ease: EASE }} />
                </span>
                <span className={`mt-3 hidden text-[13px] font-semibold sm:block ${i <= step ? 'text-navy-900' : 'text-navy-800/40'}`}>
                  <span className="mr-1.5 text-navy-800/40">0{i + 1}</span>
                  {s}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <AnimatePresence>
          {banner && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 flex items-start gap-3 rounded-2xl border border-warn/30 bg-warn/10 p-4 text-[14.5px] text-navy-900"
            >
              {banner}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 48 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -48 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: EASE }}
          >
            {step === 0 && (
              <fieldset>
                <legend className="h-display mb-6 text-[28px] sm:text-[34px]">{t.chooseService}</legend>
                <div className="grid gap-3" role="radiogroup">
                  {SERVICE_IDS.map((id) => {
                    const s = SERVICES[id];
                    const active = id === serviceId;
                    return (
                      <label
                        key={id}
                        className={`relative flex cursor-pointer items-center gap-5 rounded-2xl border p-5 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 sm:p-6 ${
                          active ? 'border-navy-800 shadow-[0_18px_40px_-24px_rgba(10,26,51,0.5)]' : 'border-line hover:border-navy-800/40'
                        }`}
                      >
                        <input type="radio" name="service" value={id} checked={active} onChange={() => setServiceId(id)} className="sr-only" />
                        <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors ${active ? 'border-navy-800' : 'border-line'}`}>
                          <span className={`size-2.5 rounded-full transition-colors ${active ? 'bg-navy-800' : 'bg-transparent'}`} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[17px] font-semibold text-navy-900">{names[id]}</span>
                          <span className="mt-1 block text-[14px] text-navy-800/60">
                            {t.duration} {fmtDuration(s.durationMin, locale)} · {s.priceFrom ? `${t.from} ${s.priceFrom} $` : t.onEstimate}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-[12px] font-semibold uppercase tracking-[0.12em] text-navy-800/45">{t.deposit}</span>
                          <span className="block text-[17px] font-semibold text-navy-900">{money(s.depositCents, locale)}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <div className="grid gap-10 md:grid-cols-[1.15fr_1fr]">
                <div>
                  <h2 className="h-display mb-6 text-[28px] sm:text-[34px]">{t.chooseDate}</h2>
                  <Calendar
                    locale={locale}
                    first={win.first}
                    last={win.last}
                    closedWeekdays={closedWeekdays}
                    value={date}
                    onChange={(d) => {
                      setDate(d);
                      setErrors({});
                    }}
                    labels={{ prevMonth: t.prevMonth, nextMonth: t.nextMonth, weekdays: t.weekdays }}
                  />
                </div>
                <div>
                  <h2 className="h-display mb-6 text-[28px] sm:text-[34px]">{t.chooseTime}</h2>
                  {date && <p className="mb-4 text-[15px] font-medium text-navy-800/70">{fmtDate(date, locale)}</p>}
                  {!date ? (
                    <p className="rounded-2xl bg-mist p-6 text-[15px] text-navy-800/60">{t.noDate}</p>
                  ) : loadingSlots && !slots ? (
                    <p className="rounded-2xl bg-mist p-6 text-[15px] text-navy-800/60" aria-live="polite">
                      {t.loading}
                    </p>
                  ) : slots && slots.length === 0 ? (
                    <p className="rounded-2xl bg-mist p-6 text-[15px] text-navy-800/60">{t.noSlots}</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.chooseTime}>
                      {slots?.map((s, i) => (
                        <motion.button
                          key={`${date}-${s}`}
                          type="button"
                          role="radio"
                          aria-checked={time === s}
                          onClick={() => {
                            setTime(s);
                            setErrors({});
                          }}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: i * 0.02, ease: EASE }}
                          className={`min-h-12 rounded-xl border text-[15px] font-semibold transition-colors ${
                            time === s ? 'border-navy-800 bg-navy-800 text-white' : 'border-line text-navy-900 hover:border-navy-800'
                          }`}
                        >
                          {fmtTime(s, locale)}
                        </motion.button>
                      ))}
                    </div>
                  )}
                  {errors.slot && <p className="mt-4 text-[13px] font-medium text-bad">{errors.slot}</p>}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-10">
                <fieldset>
                  <legend className="h-display mb-6 text-[28px] sm:text-[34px]">{t.you}</legend>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {field('name', t.fields.name, { autoComplete: 'name', className: 'sm:col-span-2' })}
                    {field('email', t.fields.email, { type: 'email', autoComplete: 'email', inputMode: 'email' })}
                    {field('phone', t.fields.phone, { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="h-display mb-6 text-[28px] sm:text-[34px]">{t.vehicle}</legend>
                  <div className="grid gap-5 sm:grid-cols-3">
                    {field('year', t.fields.year, { inputMode: 'numeric', maxLength: 4 })}
                    {field('make', t.fields.make)}
                    {field('model', t.fields.model)}
                    {serviceId === 'inspection' && field('listingUrl', t.fields.listingUrl, { type: 'url', inputMode: 'url', className: 'sm:col-span-3' })}
                    <div className="sm:col-span-3">
                      <label htmlFor="f-notes" className="mb-2 block text-[14px] font-medium text-navy-800">
                        {t.fields.notes}
                      </label>
                      <textarea
                        id="f-notes"
                        rows={4}
                        className="field resize-y"
                        placeholder={t.fields.notesPlaceholder}
                        value={form.notes}
                        onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                      />
                    </div>
                  </div>
                </fieldset>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="h-display mb-6 text-[28px] sm:text-[34px]">{t.steps[3]}</h2>
                <div className="rounded-2xl bg-mist p-6 sm:p-7">
                  <p className="text-[15.5px] leading-relaxed text-navy-800/80">{fill(t.depositPolicy, { deposit })}</p>
                  <label className="mt-6 flex cursor-pointer items-start gap-3 text-[15px] font-medium text-navy-900">
                    <input
                      id="f-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        setErrors({});
                      }}
                      className="mt-0.5 size-5 shrink-0 accent-navy-800"
                      aria-invalid={!!errors.consent}
                      aria-describedby={errors.consent ? 'e-consent' : undefined}
                    />
                    {t.consent}
                  </label>
                  {errors.consent && (
                    <p id="e-consent" className="mt-2 text-[13px] font-medium text-bad">
                      {errors.consent}
                    </p>
                  )}
                </div>
                <button type="button" onClick={pay} disabled={submitting} className="btn btn-dark mt-6 h-16 w-full text-[16px] disabled:opacity-70">
                  {submitting && (
                    <motion.span className="block size-4 rounded-full border-2 border-white border-t-transparent" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} />
                  )}
                  {submitting ? t.paying : fill(t.pay, { deposit })}
                </button>
                <p className="mt-4 text-[13px] text-navy-800/60">{demo ? t.demo : t.secure}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        {step < 3 && (
          <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} className="btn btn-ghost-dark">
                {t.back}
              </button>
            ) : (
              <span />
            )}
            <button type="button" onClick={next} className="btn btn-dark px-8">
              {t.next}
            </button>
          </div>
        )}
        {step === 3 && (
          <button type="button" onClick={() => go(2)} className="btn btn-ghost-dark mt-6">
            {t.back}
          </button>
        )}
      </div>

      {/* Récapitulatif */}
      <aside className="lg:col-span-4">
        <div className="rounded-[24px] bg-navy-800 p-7 text-white lg:sticky lg:top-28" data-theme="dark">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ice">{t.summary}</p>
          <dl className="mt-6 space-y-5 text-[15px]">
            <div>
              <dt className="text-white/50">{t.service}</dt>
              <dd className="mt-1 font-semibold">{names[serviceId]}</dd>
              <dd className="text-[13.5px] text-white/60">{fmtDuration(svc.durationMin, locale)}</dd>
            </div>
            <div>
              <dt className="text-white/50">{t.when}</dt>
              <dd className="mt-1 font-semibold">
                <AnimatePresence mode="wait">
                  <motion.span key={`${date}${time}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="block">
                    {date ? fmtDate(date, locale) : '—'}
                    {time ? ` · ${fmtTime(time, locale)}` : ''}
                  </motion.span>
                </AnimatePresence>
              </dd>
            </div>
            <div className="border-t border-white/10 pt-5">
              <div className="flex items-baseline justify-between">
                <dt className="text-white/70">{t.payNow}</dt>
                <dd className="h-display text-3xl">{deposit}</dd>
              </div>
              <p className="mt-2 text-[13px] text-white/50">{t.dueLater}</p>
            </div>
          </dl>
          <Link href={`/${locale}#faq`} className="link-draw mt-6 inline-block text-[13.5px] text-ice">
            FAQ
          </Link>
        </div>
      </aside>
    </div>
  );
}
