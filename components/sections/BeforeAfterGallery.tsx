'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { BeforeAfter } from '@/components/BeforeAfter';
import { FadeUp, SplitReveal } from '@/components/motion/SplitReveal';
import { PROJECTS, type Project } from '@/lib/before-after';
import type { Dict, Locale } from '@/lib/i18n';

const EASE = [0.22, 1, 0.36, 1] as const;

function Card({ p, i, t, locale, delay = 0 }: { p: Project; i: number; t: Dict['gallery']; locale: Locale; delay?: number }) {
  return (
    <>
      {/* Cadre 3:4, le format des photos : rien n'est recadré ni zoomé */}
      <div className="aspect-[3/4]">
        <BeforeAfter
          before={p.before}
          after={p.after}
          labels={{ before: t.before, after: t.after, slider: `${t.slider} — ${p.label[locale]}` }}
          sizes="(min-width:1024px) 344px, 90vw"
          className="h-full w-full rounded-[22px] bg-mist"
          focus={p.focus}
          delay={delay}
          playKey={p.id}
        />
      </div>
      <p className="mt-4 flex gap-2.5 text-[15px] font-medium leading-snug text-navy-800">
        <span className="tabular-nums text-navy-600">0{i + 1}</span>
        {p.label[locale]}
      </p>
    </>
  );
}

export function BeforeAfterGallery({ t, locale }: { t: Dict['gallery']; locale: Locale }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (d: number) => {
    setDir(d);
    setIndex((i) => (i + d + PROJECTS.length) % PROJECTS.length);
  };
  const current = PROJECTS[index];

  return (
    <section id="avant-apres" className="bg-white py-24 text-navy-900 sm:py-32" data-theme="light" aria-labelledby="avant-apres-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <SplitReveal id="avant-apres-title" lines={[t.title]} className="h-display text-[clamp(2.4rem,5.4vw,5.2rem)] leading-[0.95] lg:col-span-7" />
          <FadeUp className="lg:col-span-5">
            <p className="text-[17px] leading-relaxed text-navy-800/70">{t.body}</p>
            <Link href={`/${locale}/reserver?service=carrosserie`} className="btn btn-dark mt-6">
              {t.cta}
            </Link>
          </FadeUp>
        </div>

        {/* Desktop : deux rangées (3 + 2 centrées) */}
        <ul className="mx-auto mt-20 hidden max-w-[1080px] grid-cols-6 gap-x-6 gap-y-14 lg:grid">
          {PROJECTS.map((p, i) => (
            <motion.li
              key={p.id}
              className={`col-span-2 ${i === 3 ? 'col-start-2' : ''}`}
              initial={reduce ? false : { opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.9, delay: (i % 3) * 0.1, ease: EASE }}
            >
              <Card p={p} i={i} t={t} locale={locale} delay={(i % 3) * 0.15} />
            </motion.li>
          ))}
        </ul>

        {/* Mobile et tablette : un travail à la fois */}
        <div className="mt-12 lg:hidden">
          <div className="relative mx-auto w-full max-w-[460px] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={current.id}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ x: `${d * 100}%`, opacity: 0 }),
                  center: { x: '0%', opacity: 1 },
                  exit: (d: number) => ({ x: `${d * -100}%`, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.55, ease: EASE }}
              >
                <Card p={current} i={index} t={t} locale={locale} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mx-auto mt-6 flex max-w-[460px] items-center justify-between">
            <button type="button" onClick={() => go(-1)} className="btn btn-ghost-dark min-w-24 px-5" aria-label={t.prev}>
              {t.prev}
            </button>
            <p className="text-[14px] font-semibold tabular-nums text-navy-800" aria-live="polite">
              {String(index + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
            </p>
            <button type="button" onClick={() => go(1)} className="btn btn-dark min-w-24 px-5" aria-label={t.next}>
              {t.next}
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-[13px] text-navy-800/50">{t.hint}</p>
      </div>
    </section>
  );
}
