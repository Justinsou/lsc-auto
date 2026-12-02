'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Monogram } from '@/components/brand/Monogram';
import { useIntro } from '@/components/motion/Intro';

const KEY = 'lsc-intro-seen';

/** Rideau d'introduction : le monogramme se dessine, puis le rideau se lève. Une fois par session. */
export function Preloader() {
  const { setReady } = useIntro();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);
  const [skip, setSkip] = useState<boolean | null>(null);

  useEffect(() => {
    const seen = sessionStorage.getItem(KEY) === '1';
    if (seen || reduce) {
      setSkip(true);
      setShow(false);
      setReady(true);
    } else {
      setSkip(false);
      document.documentElement.style.overflow = 'hidden';
    }
  }, [reduce, setReady]);

  const finish = () => {
    sessionStorage.setItem(KEY, '1');
    setTimeout(() => {
      setShow(false);
      document.documentElement.style.overflow = '';
      setReady(true);
    }, 250);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[90] grid place-items-center bg-navy-900"
          initial={false}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          style={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          {skip === false && (
            <motion.div
              className="flex flex-col items-center gap-6"
              exit={{ y: -40, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            >
              <Monogram draw color="#FFFFFF" className="h-28 w-auto sm:h-36" onDrawn={finish} />
              <motion.span
                className="text-[11px] font-semibold uppercase tracking-[0.5em] text-ice"
                initial={{ opacity: 0, letterSpacing: '0.2em' }}
                animate={{ opacity: 1, letterSpacing: '0.5em' }}
                transition={{ delay: 0.9, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              >
                LSC Auto
              </motion.span>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
