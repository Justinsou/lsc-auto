'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useRef, type ElementType } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  lines: readonly string[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  delay?: number;
  /** Démarre à l'apparition dans la fenêtre (défaut) ou quand `play` passe à true. */
  play?: boolean;
  stagger?: number;
  id?: string;
};

/** Titre révélé ligne par ligne, chaque ligne glisse hors d'un masque. */
export function SplitReveal({ lines, as: Tag = 'h2', className, lineClassName, delay = 0, play, stagger = 0.09, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduce = useReducedMotion();
  const show = play ?? inView;

  return (
    <Tag ref={ref} id={id} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className={`block will-change-transform ${lineClassName ?? ''}`}
            initial={reduce ? false : { y: '108%', rotate: 2 }}
            animate={show || reduce ? { y: '0%', rotate: 0 } : undefined}
            transition={{ duration: 1.05, ease: EASE, delay: delay + i * stagger }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Bloc qui monte en fondu à l'apparition (pour les paragraphes d'introduction de section). */
export function FadeUp({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export { EASE };
