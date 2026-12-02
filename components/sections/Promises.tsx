'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { SplitReveal } from '@/components/motion/SplitReveal';
import type { Dict } from '@/lib/i18n';

export function Promises({ t }: { t: Dict['promises'] }) {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden bg-navy-800 py-24 text-white sm:py-32" data-theme="dark" aria-labelledby="promesses-title">
      <div className="wrap">
        <SplitReveal id="promesses-title" lines={[t.title]} className="h-display max-w-3xl text-[clamp(2.4rem,5vw,4.8rem)] leading-[0.95]" />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {t.items.map((it, i) => (
            <motion.li
              key={it.title}
              className="group flex min-h-[280px] flex-col rounded-[24px] bg-white/[0.04] p-7 ring-1 ring-white/10 transition-[background-color,transform] duration-500 ease-out-expo hover:-translate-y-0.5 hover:bg-white/[0.07]"
              initial={reduce ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="font-display text-[56px] font-semibold leading-none tracking-[-0.05em] text-ice/30 transition-colors duration-500 group-hover:text-ice">0{i + 1}</span>
              <h3 className="h-display mt-auto pt-10 text-[22px] leading-tight">{it.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/65">{it.body}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
