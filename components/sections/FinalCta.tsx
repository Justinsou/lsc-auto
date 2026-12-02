'use client';

import Link from 'next/link';
import { Monogram } from '@/components/brand/Monogram';
import { Magnetic } from '@/components/motion/Magnetic';
import { FadeUp, SplitReveal } from '@/components/motion/SplitReveal';
import type { Dict, Locale } from '@/lib/i18n';

export function FinalCta({ t, locale }: { t: Dict['cta']; locale: Locale }) {
  return (
    <section className="relative overflow-hidden bg-navy-900 py-28 text-white sm:py-40" data-theme="dark" aria-labelledby="cta-title">
      <div className="pointer-events-none absolute -right-24 top-1/2 hidden -translate-y-1/2 opacity-[0.07] lg:block">
        <Monogram className="h-[560px] w-auto" color="#FFFFFF" draw title="" />
      </div>
      <div className="wrap relative">
        <h2 id="cta-title" className="h-display max-w-5xl text-[clamp(2.6rem,6.6vw,6.6rem)] leading-[0.92]">
          <SplitReveal as="span" lines={[t.title[0]]} className="block" />
          <SplitReveal as="span" lines={[t.title[1]]} delay={0.1} className="block" lineClassName="serif-accent text-ice" />
        </h2>
        <FadeUp className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-[17px] leading-relaxed text-white/70">{t.body}</p>
          <Magnetic strength={0.35}>
            <Link href={`/${locale}/reserver`} className="btn btn-light h-16 w-full px-10 text-[16px] sm:w-auto">
              {t.button}
            </Link>
          </Magnetic>
        </FadeUp>
      </div>
    </section>
  );
}
