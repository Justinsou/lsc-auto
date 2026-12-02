'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Monogram } from '@/components/brand/Monogram';
import { FadeUp, SplitReveal } from '@/components/motion/SplitReveal';
import type { Dict, Locale } from '@/lib/i18n';
import { money } from '@/lib/services';

type Status = 'ok' | 'warn' | 'bad';
// Teintes assombries pour rester lisibles en petit texte sur blanc
const TEXT: Record<Status, string> = { ok: 'text-[#17714A]', warn: 'text-[#95560A]', bad: 'text-[#A3311F]' };

/** Exemple de rapport présenté comme un vrai document : une feuille, un tableau, un avis signé. */
export function Report({ t, locale }: { t: Dict['report']; locale: Locale }) {
  const reduce = useReducedMotion();
  const items = t.items as readonly { label: string; status: Status; note: string; cost?: number }[];
  const total = items.reduce((s, i) => s + (i.cost ?? 0), 0);

  return (
    <section id="rapport" className="bg-navy-900 py-24 text-white sm:py-32" data-theme="dark" aria-labelledby="rapport-title">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <SplitReveal id="rapport-title" lines={[t.title]} className="h-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.95]" />
          <FadeUp>
            <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-white/70">{t.body}</p>
          </FadeUp>
        </div>

        <motion.article
          className="bg-white p-6 text-navy-900 sm:p-10 lg:col-span-8"
          data-theme="light"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <header className="flex items-start justify-between gap-6 border-b-2 border-navy-900 pb-5">
            <div>
              <p className="text-[13px] text-navy-800/55">{t.sample}</p>
              <h3 className="mt-1 text-[20px] font-semibold leading-tight sm:text-[22px]">{t.docTitle}</h3>
              <p className="mt-1 text-[15px] text-navy-800/70">{t.vehicle}</p>
            </div>
            <Monogram className="h-12 w-auto shrink-0 text-navy-900" title="" />
          </header>

          <table className="mt-2 w-full border-collapse text-left text-[15px]">
            <thead className="hidden sm:table-header-group">
              <tr className="text-[13px] text-navy-800/55">
                <th className="py-3 pr-4 font-normal">{t.columns.item}</th>
                <th className="py-3 pr-4 font-normal">{t.columns.finding}</th>
                <th className="py-3 text-right font-normal">{t.columns.cost}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.label} className="block border-t border-line py-3 sm:table-row sm:py-0">
                  <td className="block pr-4 font-medium sm:table-cell sm:py-4 sm:align-top">{it.label}</td>
                  <td className="block pr-4 text-navy-800/75 sm:table-cell sm:py-4 sm:align-top">
                    <span className={`font-semibold ${TEXT[it.status]}`}>{t.legend[it.status]}</span>
                    <span className="text-navy-800/40"> — </span>
                    {it.note}
                  </td>
                  <td
                    className={`tabular-nums sm:table-cell sm:py-4 sm:text-right sm:align-top ${it.cost ? 'mt-1 block font-semibold sm:font-normal' : 'hidden'}`}
                  >
                    {it.cost ? money(it.cost * 100, locale) : <span className="text-navy-800/35">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="flex items-baseline justify-between border-t-2 border-navy-900 pt-3 sm:table-row sm:pt-0">
                <td colSpan={2} className="font-semibold sm:table-cell sm:py-4">
                  {t.totalLabel}
                </td>
                <td className="text-[18px] font-semibold tabular-nums sm:table-cell sm:py-4 sm:text-right">{money(total * 100, locale)}</td>
              </tr>
            </tfoot>
          </table>

          <div className="mt-6 border-t border-line pt-6">
            <p className="text-[13px] text-navy-800/55">{t.verdictLabel}</p>
            <p className="mt-2 max-w-xl text-[17px] leading-relaxed">{t.verdict}</p>
            <p className="mt-4 text-[14px] text-navy-800/70">— {t.signature}</p>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
