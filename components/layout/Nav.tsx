'use client';

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Monogram } from '@/components/brand/Monogram';
import { BASE_PATH } from '@/lib/env';
import type { Dict, Locale } from '@/lib/i18n';

const EASE = [0.76, 0, 0.24, 1] as const;

export function Nav({ t, locale }: { t: Dict['nav']; locale: Locale }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const isHome = pathname.replace(/\/$/, '') === `/${locale}`;
  // Liens d'ancre en <a> simple : on ajoute nous-mêmes le sous-dossier éventuel (GitHub Pages)
  const base = isHome ? '' : `${BASE_PATH}/${locale}/`;
  const other: Locale = locale === 'fr' ? 'en' : 'fr';
  const switchHref = pathname.replace(/^\/(fr|en)/, `/${other}`) || `/${other}`;

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > 300 && y > prev && !open);
  });

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = [
    { href: `${base}#avant-apres`, label: t.work },
    { href: `${base}#inspection`, label: t.inspection },
    { href: `${base}#rapport`, label: t.report },
    { href: `${base}#services`, label: t.services },
    { href: `${base}#lohan`, label: t.about },
    { href: `${base}#faq`, label: t.faq },
  ];

  return (
    <>
      <a
        href="#contenu"
        className="fixed left-4 top-4 z-[95] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-semibold text-navy-900 focus:translate-y-0"
      >
        {t.skip}
      </a>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.5, ease: EASE }}
        data-theme="dark"
      >
        <div className="wrap pt-3 sm:pt-4">
          <nav
            aria-label="Principal"
            className={`flex h-16 items-center justify-between rounded-full pl-4 pr-2 transition-[background-color,backdrop-filter,box-shadow] duration-500 sm:pl-5 ${
              solid || !isHome ? 'bg-navy-900/80 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-xl' : 'bg-transparent'
            }`}
          >
            <Link href={`/${locale}`} className="flex items-center gap-3 text-white" aria-label="LSC Auto — accueil">
              <Monogram className="h-9 w-auto" color="#FFFFFF" title="" />
              <span className="hidden text-[13px] font-semibold uppercase tracking-[0.28em] sm:block">LSC Auto</span>
            </Link>

            <ul className="hidden items-center gap-1 lg:flex">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="group relative block rounded-full px-4 py-2.5 text-[14px] font-medium text-white/75 transition-colors hover:text-white">
                    <span className="link-draw pb-0.5">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-1.5">
              <Link
                href={switchHref}
                hrefLang={other}
                className="hidden min-h-11 items-center rounded-full px-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-white/70 transition-colors hover:text-white sm:inline-flex"
                aria-label={t.switchTo}
              >
                {other}
              </Link>
              <Link href={`/${locale}/reserver`} className="btn btn-light min-h-11 px-5 text-[14px]">
                {t.book}
              </Link>
              <button
                type="button"
                className="grid size-11 place-items-center rounded-full text-white lg:hidden"
                aria-expanded={open}
                aria-controls="menu-mobile"
                aria-label={open ? t.close : t.menu}
                onClick={() => setOpen((v) => !v)}
              >
                <span className="relative block h-3 w-5">
                  <motion.span className="absolute left-0 top-0 h-[1.5px] w-5 bg-current" animate={open ? { rotate: 45, y: 5.5 } : { rotate: 0, y: 0 }} />
                  <motion.span className="absolute bottom-0 left-0 h-[1.5px] w-5 bg-current" animate={open ? { rotate: -45, y: -5.5 } : { rotate: 0, y: 0 }} />
                </span>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            className="fixed inset-0 z-40 flex flex-col bg-navy-900 pt-28 lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: EASE }}
            data-theme="dark"
          >
            <ul className="wrap flex flex-col">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden border-b border-white/10">
                  <motion.a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="h-display block py-4 text-4xl text-white"
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.05 }}
                  >
                    {l.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="wrap mt-auto flex flex-col gap-3 pb-10">
              <Link href={`/${locale}/reserver`} onClick={() => setOpen(false)} className="btn btn-light w-full">
                {t.book}
              </Link>
              <Link href={switchHref} hrefLang={other} onClick={() => setOpen(false)} className="btn btn-ghost-light w-full">
                {t.switchTo}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
