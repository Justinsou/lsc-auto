'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { useIntro } from '@/components/motion/Intro';
import { Magnetic } from '@/components/motion/Magnetic';
import { SplitReveal, EASE } from '@/components/motion/SplitReveal';
import type { Dict, Locale } from '@/lib/i18n';
import { PHOTOS } from '@/lib/photos';

export function Hero({ t, locale }: { t: Dict['hero']; locale: Locale }) {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useIntro();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const appear = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: ready || reduce ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1, ease: EASE, delay },
  });

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-navy-900 text-white" data-theme="dark" aria-labelledby="hero-title">
      {/* Photo de fond */}
      <motion.div
        className="absolute inset-0 -z-10"
        style={reduce ? undefined : { y: imgY, scale: imgScale }}
        initial={reduce ? false : { clipPath: 'inset(12% 10% 12% 10% round 28px)' }}
        animate={ready || reduce ? { clipPath: 'inset(0% 0% 0% 0% round 0px)' } : undefined}
        transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1] }}
      >
        <Image
          src={PHOTOS.hero.src}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_50%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,17,31,0.55)_0%,rgba(7,17,31,0.35)_35%,rgba(7,17,31,0.92)_80%,#07111F_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,17,31,0.85)_0%,rgba(7,17,31,0.2)_70%)]" />
        <div className="absolute inset-0 bg-navy-800/15 mix-blend-color" />
      </motion.div>
      <div className="grain pointer-events-none absolute inset-0 -z-10" />

      <motion.div className="wrap flex flex-1 flex-col justify-end pb-10 pt-32 sm:pb-12" style={reduce ? undefined : { y: contentY, opacity: fade }}>
        <h1 id="hero-title" className="h-display text-[clamp(3.1rem,10.5vw,10.5rem)] leading-[0.9]">
          <SplitReveal as="span" lines={[t.lines[0]]} play={ready} delay={0.1} className="block" />
          <SplitReveal as="span" lines={[t.lines[1]]} play={ready} delay={0.22} className="block" lineClassName="serif-accent text-ice" />
        </h1>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <motion.p className="max-w-xl text-[17px] leading-relaxed text-white/75 lg:col-span-6 lg:text-lg" {...appear(0.6)}>
            {t.lead}
          </motion.p>
          <motion.div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end" {...appear(0.75)}>
            <Magnetic>
              <Link href={`/${locale}/reserver?service=inspection`} className="btn btn-light w-full sm:w-auto">
                {t.primary}
              </Link>
            </Magnetic>
            <a href="#rapport" className="btn btn-ghost-light w-full sm:w-auto">
              {t.secondary}
            </a>
          </motion.div>
        </div>

        <motion.ul className="mt-12 grid border-t border-white/15 sm:grid-cols-3" {...appear(0.9)}>
          {t.facts.map((f, i) => (
            <li key={f} className={`flex items-baseline gap-4 py-5 text-[15px] font-medium text-white/85 sm:px-6 sm:first:pl-0 ${i ? 'border-t border-white/15 sm:border-l sm:border-t-0' : ''}`}>
              <span className="text-[12px] font-semibold tabular-nums text-ice">0{i + 1}</span>
              {f}
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
