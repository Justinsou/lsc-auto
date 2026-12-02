'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useRef } from 'react';
import { Monogram } from '@/components/brand/Monogram';
import { SplitReveal } from '@/components/motion/SplitReveal';
import { WordHighlight } from '@/components/motion/WordHighlight';
import type { Dict } from '@/lib/i18n';
import { PHOTOS } from '@/lib/photos';

export function About({ t }: { t: Dict['about'] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <section id="lohan" className="bg-white py-24 text-navy-900 sm:py-32" data-theme="light" aria-labelledby="lohan-title">
      <div className="wrap grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SplitReveal id="lohan-title" lines={[t.title]} className="h-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.95]" />
          <div ref={ref} className="relative mt-10 aspect-[4/5] overflow-hidden rounded-[28px] lg:max-w-md">
            <motion.div className="absolute inset-[-8%_0]" style={reduce ? undefined : { y: imgY }}>
              <Image src={PHOTOS.amortisseur.src} alt="" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover object-[50%_88%]" />
            </motion.div>
          </div>
        </div>

        <div className="flex flex-col justify-end lg:col-span-7">
          <Monogram className="mb-10 h-20 w-auto self-start text-navy-800" draw title="" />
          <WordHighlight text={t.quote} className="h-display text-[clamp(1.75rem,3.2vw,3rem)] leading-[1.12] tracking-[-0.025em] text-navy-900" />
          <div className="mt-10 flex items-center gap-4 border-t border-line pt-6">
            <div>
              <p className="text-[16px] font-semibold">{t.name}</p>
              <p className="text-[14px] text-navy-800/60">{t.role}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
