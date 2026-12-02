'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { PROJECTS } from '@/lib/before-after';
import { FadeUp, SplitReveal } from '@/components/motion/SplitReveal';
import { fill, type Dict, type Locale } from '@/lib/i18n';
import { PHOTOS } from '@/lib/photos';
import { money, SERVICES } from '@/lib/services';


export function Services({ t, g, locale }: { t: Dict['services']; g: Dict['gallery']; locale: Locale }) {
  const reduce = useReducedMotion();
  const ids = ['carrosserie', 'freins'] as const;

  return (
    <section id="services" className="bg-mist py-24 text-navy-900 sm:py-32" data-theme="light" aria-labelledby="services-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SplitReveal id="services-title" lines={[t.title]} className="h-display text-[clamp(2.4rem,5.4vw,5.2rem)] leading-[0.95]" />
          </div>
          <FadeUp className="lg:col-span-5">
            <p className="text-[17px] leading-relaxed text-navy-800/70">{t.intro}</p>
          </FadeUp>
        </div>

        <div className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-2">
          {ids.map((id, i) => {
            const it = t.items[id];
            const svc = SERVICES[id];
            const price = svc.priceFrom ? fill(it.price, { price: `${svc.priceFrom} $` }) : it.price;
            return (
              <motion.div
                key={id}
                initial={reduce ? false : { opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 1, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={`/${locale}/reserver?service=${id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-white transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-0.5 hover:shadow-[0_30px_80px_-40px_rgba(10,26,51,0.45)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <motion.div
                      className="absolute inset-0"
                      initial={reduce ? false : { clipPath: 'inset(100% 0 0 0)' }}
                      whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1], delay: 0.1 + i * 0.12 }}
                    >
                      {id === 'carrosserie' ? (
                        <div className="absolute inset-0 grid grid-cols-2 gap-px bg-white">
                          {/* Avant | après côte à côte : deux photos 3:4 dans un cadre 4:3, presque sans recadrage */}
                          {[PROJECTS[0].before, PROJECTS[0].after].map((src, k) => (
                            <div key={src} className="relative overflow-hidden">
                              <Image
                                src={src}
                                alt={`${k ? g.after : g.before} — ${PROJECTS[0].label[locale]}`}
                                fill
                                sizes="(min-width:1024px) 25vw, 50vw"
                                className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.03]"
                              />
                            </div>
                          ))}
                          <span className="absolute left-3 top-3 rounded-full bg-navy-900/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
                            {g.before}
                          </span>
                          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-900 backdrop-blur">
                            {g.after}
                          </span>
                        </div>
                      ) : (
                        <Image
                          src={PHOTOS.frein.src}
                          alt=""
                          fill
                          sizes="(min-width:1024px) 50vw, 100vw"
                          className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.03]"
                        />
                      )}
                    </motion.div>
                  </div>
                  <div className="flex flex-1 flex-col p-7 sm:p-9">
                    <p className="text-[13px] font-semibold tabular-nums text-navy-600">{it.n}</p>
                    <h3 className="h-display mt-2 text-[30px] leading-tight sm:text-[36px]">{it.title}</h3>
                    <p className="mt-4 text-[16px] leading-relaxed text-navy-800/70">{it.body}</p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {it.tags.map((tag) => (
                        <li key={tag} className="rounded-full border border-line px-3.5 py-1.5 text-[13px] font-medium text-navy-800/80">
                          {tag}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-col gap-3 border-t border-line pt-6 text-[14px] sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <span>
                        <span className="font-semibold">{price}</span>
                        <span className="text-navy-800/60"> · {fill(t.depositShort, { deposit: money(svc.depositCents, locale) })}</span>
                      </span>
                      <span className="link-draw self-start whitespace-nowrap font-semibold text-navy-800 group-hover:[background-size:100%_1px] sm:self-auto">{t.book}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
