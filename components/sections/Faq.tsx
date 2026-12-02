'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useId, useState } from 'react';
import { FadeUp, SplitReveal } from '@/components/motion/SplitReveal';
import { fill, type Dict, type Locale } from '@/lib/i18n';
import { money, SERVICES } from '@/lib/services';
import { SITE } from '@/lib/site';

const EASE = [0.22, 1, 0.36, 1] as const;
// Typographie française : espace insécable avant ? ! : ; pour que le signe ne passe jamais seul à la ligne
const nbsp = (s: string) => s.replace(/ ([?!:;])/g, '\u00A0$1');

export function Faq({ t, locale }: { t: Dict['faq']; locale: Locale }) {
  const [group, setGroup] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  // Montants de dépôt tirés de la configuration des services, pour rester cohérents partout
  const deposits = {
    inspection: money(SERVICES.inspection.depositCents, locale),
    freins: money(SERVICES.freins.depositCents, locale),
    carrosserie: money(SERVICES.carrosserie.depositCents, locale),
  };
  const items = t.groups[group].items;

  return (
    <section id="faq" className="bg-white py-24 text-navy-900 sm:py-32" data-theme="light" aria-labelledby="faq-title">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SplitReveal id="faq-title" lines={[t.title]} className="h-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.95]" />
            <FadeUp>
              <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-navy-800/70">{t.intro}</p>
              <div className="mt-10 max-w-sm border-t border-line pt-8">
                <p className="text-[17px] font-semibold">{t.contactTitle}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-navy-800/70">{t.contactBody}</p>
                <a href={`mailto:${SITE.email}`} className="link-draw mt-3 inline-block text-[15px] font-semibold text-navy-600">
                  {SITE.email}
                </a>
                <div>
                  <Link href={`/${locale}/reserver`} className="btn btn-dark mt-6">
                    {t.contactCta}
                  </Link>
                </div>
              </div>
            </FadeUp>
          </div>
        </div>

        {/* min-w-0 : la rangée d’onglets défile dans la colonne au lieu de l’élargir */}
        <div className="min-w-0 lg:col-span-7">
          {/* Catégories */}
          <div role="tablist" aria-label={t.title} className="-mx-5 flex gap-7 overflow-x-auto border-b border-line px-5 [scrollbar-width:none] [mask-image:linear-gradient(to_right,black_80%,transparent)] sm:mx-0 sm:px-0 sm:[mask-image:none] [&::-webkit-scrollbar]:hidden">
            {t.groups.map((g, i) => (
              <button
                key={g.name}
                type="button"
                role="tab"
                id={`${uid}-tab-${i}`}
                aria-selected={group === i}
                aria-controls={`${uid}-panel`}
                onClick={() => {
                  setGroup(i);
                  setOpen(0);
                }}
                className={`relative min-h-12 shrink-0 whitespace-nowrap pb-3 pt-2 text-[15px] font-semibold transition-colors ${
                  group === i ? 'text-navy-900' : 'text-navy-800/45 hover:text-navy-800'
                }`}
              >
                {g.name}
                <span className="ml-2 text-[13px] font-medium tabular-nums text-navy-800/35">{g.items.length}</span>
                {group === i && <motion.span layoutId={`${uid}-tab-line`} className="absolute inset-x-0 -bottom-px h-0.5 bg-navy-900" transition={{ duration: 0.4, ease: EASE }} />}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={group}
              id={`${uid}-panel`}
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${group}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {items.map((it, i) => {
                const isOpen = open === i;
                return (
                  <li key={it.q} className="border-b border-line">
                    <h3>
                      <button
                        type="button"
                        className="group flex w-full items-start justify-between gap-6 py-6 text-left"
                        aria-expanded={isOpen}
                        aria-controls={`${uid}-a-${group}-${i}`}
                        onClick={() => setOpen(isOpen ? null : i)}
                      >
                        <span className={`text-[18px] font-semibold leading-snug transition-colors sm:text-[19px] ${isOpen ? 'text-navy-900' : 'text-navy-900 group-hover:text-navy-600'}`}>
                          {nbsp(it.q)}
                        </span>
                        {/* Plus qui pivote en croix à l'ouverture */}
                        <motion.span
                          aria-hidden
                          className="relative mt-1.5 size-4 shrink-0 text-navy-800"
                          animate={{ rotate: isOpen ? 45 : 0 }}
                          transition={{ duration: 0.35, ease: EASE }}
                        >
                          <span className="absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 bg-current" />
                          <span className="absolute left-1/2 top-0 h-4 w-[1.5px] -translate-x-1/2 bg-current" />
                        </motion.span>
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`${uid}-a-${group}-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-2xl pb-7 pr-10 text-[16px] leading-relaxed text-navy-800/70">{nbsp(fill(it.a, deposits))}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
