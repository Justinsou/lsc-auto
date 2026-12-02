'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { Monogram } from '@/components/brand/Monogram';
import type { Dict, Locale } from '@/lib/i18n';
import { PHOTO_CREDITS } from '@/lib/photos';
import { SITE } from '@/lib/site';

export function Footer({ t, nav, locale }: { t: Dict['footer']; nav: Dict['nav']; locale: Locale }) {
  const reduce = useReducedMotion();
  const base = `/${locale}`;
  const word = 'LSC AUTO'.split('');

  return (
    <footer className="relative overflow-hidden bg-navy-950 pt-20 text-white" data-theme="dark">
      <div className="wrap grid gap-12 border-b border-white/10 pb-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Monogram className="h-16 w-auto" color="#FFFFFF" title="LSC Auto" />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/60">{t.tagline}</p>
        </div>
        <div className="lg:col-span-2">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ice">{t.navTitle}</h2>
          <ul className="mt-5 space-y-1 text-[15px] text-white/75">
            {[
              [`${base}#inspection`, nav.inspection],
              [`${base}#services`, nav.services],
              [`${base}#faq`, nav.faq],
              [`${base}/reserver`, nav.book],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="link-draw inline-flex min-h-11 items-center hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ice">{t.hours}</h2>
          <ul className="mt-5 space-y-2.5 text-[15px] text-white/75">
            {t.hoursLines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ice">{t.contact}</h2>
          <ul className="mt-5 space-y-2.5 text-[15px] text-white/75">
            <li>{SITE.area}</li>
            <li>
              <a href={`mailto:${SITE.email}`} className="link-draw hover:text-white">
                {SITE.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="wrap overflow-hidden py-6" aria-hidden>
        <p className="h-display flex justify-between text-[clamp(4rem,17.5vw,17rem)] leading-[0.8] tracking-[-0.06em] text-white/[0.92]">
          {word.map((c, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={reduce ? false : { y: '100%' }}
              whileInView={{ y: '0%' }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              {c === ' ' ? ' ' : c}
            </motion.span>
          ))}
        </p>
      </div>

      <div className="wrap flex flex-col gap-2 border-t border-white/10 py-6 text-[12.5px] text-white/45 sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} LSC Auto · {SITE.owner}. {t.rights}
        </p>
        <p>
          {t.credits} : {PHOTO_CREDITS}
        </p>
      </div>
    </footer>
  );
}
