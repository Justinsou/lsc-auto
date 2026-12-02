'use client';

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Magnetic } from '@/components/motion/Magnetic';
import { FadeUp, SplitReveal } from '@/components/motion/SplitReveal';
import { fill, type Dict, type Locale } from '@/lib/i18n';
import { PHOTOS } from '@/lib/photos';
import { money, SERVICES } from '@/lib/services';

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return desktop;
}

export function Inspection({ t, locale }: { t: Dict['inspection']; locale: Locale }) {
  const svc = SERVICES.inspection;
  const reduce = useReducedMotion();
  const desktop = useDesktop();
  const pin = desktop && !reduce;
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);

  useIso(() => {
    if (!pin) return setDist(0);
    const measure = () => track.current && setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [pin]);

  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] });
  const xRaw = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const x = useSpring(xRaw, { stiffness: 140, damping: 30, mass: 0.3 });
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  const cards = (
    <>
      {t.steps.map((s) => (
        <article
          key={s.n}
          className={`group relative flex shrink-0 flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-mist p-7 transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-30px_rgba(10,26,51,0.35)] sm:p-9 ${
            pin ? 'h-[min(58vh,520px)] w-[min(420px,34vw)]' : 'min-h-[300px] w-full'
          }`}
        >
          <span className="font-display text-[clamp(4rem,7vw,6.5rem)] font-semibold leading-none tracking-[-0.06em] text-navy-800/10 transition-colors duration-500 group-hover:text-navy-600/25">
            {s.n}
          </span>
          <div>
            <h3 className="h-display text-[28px] leading-tight text-navy-900 sm:text-[32px]">{s.title}</h3>
            <p className="mt-3 text-[15.5px] leading-relaxed text-navy-800/70">{s.body}</p>
          </div>
        </article>
      ))}
      <div
        className={`relative shrink-0 overflow-hidden rounded-[28px] ${pin ? 'h-[min(58vh,520px)] w-[min(640px,48vw)]' : 'aspect-[4/3] w-full'}`}
      >
        <Image src={PHOTOS.pont.src} alt="" fill sizes="(min-width:1024px) 48vw, 100vw" className="object-cover object-[30%_50%] transition-transform duration-700 ease-out-expo hover:scale-[1.03]" />
      </div>
    </>
  );

  return (
    <section id="inspection" className="relative bg-white text-navy-900" data-theme="light" aria-labelledby="inspection-title">
      <div ref={outer} style={pin && dist ? { height: `calc(100vh + ${Math.round(dist * 1.5)}px)` } : undefined} className="relative">
        <div className={pin ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden' : 'py-24 sm:py-32'}>
          <div className="wrap grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SplitReveal id="inspection-title" lines={[t.title]} className="h-display text-[clamp(2.4rem,5.4vw,5.2rem)] leading-[0.95]" />
            </div>
            <FadeUp className="lg:col-span-5">
              <p className="text-[17px] leading-relaxed text-navy-800/70">{t.intro}</p>
            </FadeUp>
          </div>

          {pin ? (
            <div className="mt-10 lg:mt-14">
              <motion.div ref={track} className="flex w-max gap-5 pl-[max(1.25rem,calc((100vw-1360px)/2+3rem))] pr-12" style={{ x }}>
                {cards}
              </motion.div>
              <div className="wrap mt-10">
                <div className="h-px w-full bg-line">
                  <motion.div className="h-px bg-navy-800" style={{ width: bar }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="wrap mt-12 grid gap-4 sm:grid-cols-2">{cards}</div>
          )}
        </div>
      </div>

      {/* Points vérifiés + prix */}
      <div className="wrap grid gap-6 pb-24 pt-8 sm:pb-32 lg:grid-cols-12 lg:pt-20">
        <div className="lg:col-span-7">
          <h3 className="h-display text-2xl text-navy-900 sm:text-3xl">{t.pointsTitle}</h3>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
            {t.points.map((p, i) => (
              <motion.li
                key={p}
                className="flex items-center gap-4 border-b border-line py-4 text-[16px] font-medium text-navy-800"
                initial={reduce ? false : { opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.6, delay: (i % 5) * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="w-6 shrink-0 text-[12px] font-semibold tabular-nums text-navy-600">{String(i + 1).padStart(2, '0')}</span>
                {p}
              </motion.li>
            ))}
          </ul>
        </div>

        <FadeUp className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-[28px] bg-navy-800 p-8 text-white sm:p-10" data-theme="dark">
            <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-navy-600/40 blur-3xl" />
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-ice">{t.priceLabel}</p>
            <p className="mt-6 flex items-baseline gap-3">
              <span className="text-white/60">{t.from}</span>
              <span className="h-display text-7xl leading-none">{svc.priceFrom} $</span>
            </p>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10 text-[15px] text-white/80">
              <li className="py-3.5">{t.duration}</li>
              <li className="py-3.5">{fill(t.deposit, { deposit: money(svc.depositCents, locale) })}</li>
              <li className="py-3.5">{t.steps[2].title}</li>
            </ul>
            <Magnetic className="mt-10 w-full">
              <Link href={`/${locale}/reserver?service=inspection`} className="btn btn-light w-full">
                {t.cta}
              </Link>
            </Magnetic>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
