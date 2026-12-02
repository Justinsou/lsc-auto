'use client';

import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

type Props = {
  before: string;
  after: string;
  labels: { before: string; after: string; slider: string };
  /** drag : poignée à glisser (et clavier). hover : la séparation suit la souris (pour les cartes cliquables). */
  mode?: 'drag' | 'hover';
  sizes?: string;
  className?: string;
  imgClassName?: string;
  focus?: string;
  /** Délai avant le balayage d'introduction (s) */
  delay?: number;
  /** Change la clé pour rejouer l'animation d'introduction. */
  playKey?: string;
};

/** Comparateur avant / après : l'image « avant » est découpée à gauche de la séparation. */
export function BeforeAfter({ before, after, labels, mode = 'drag', sizes = '50vw', className, imgClassName = 'object-cover', playKey, focus, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' });
  const reduce = useReducedMotion();
  const pos = useMotionValue(50);
  const clip = useTransform(pos, (v) => `inset(0 ${100 - v}% 0 0)`);
  const left = useTransform(pos, (v) => `${v}%`);
  const [value, setValue] = useState(50);
  const dragging = useRef(false);
  useMotionValueEvent(pos, 'change', (v) => setValue(Math.round(v)));

  // Balayage d'introduction : montre l'« après », puis revient au milieu
  useEffect(() => {
    if (!inView || reduce) return;
    pos.set(92);
    const c = animate(pos, [92, 12, 50], { duration: 2.2, ease: [0.65, 0, 0.35, 1], times: [0, 0.55, 1], delay: 0.3 + delay });
    return () => c.stop();
  }, [inView, reduce, pos, playKey, delay]);

  const setFromEvent = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    pos.set(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const handlers =
    mode === 'drag'
      ? {
          onPointerDown: (e: React.PointerEvent) => {
            dragging.current = true;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            pos.stop();
            setFromEvent(e.clientX);
          },
          onPointerMove: (e: React.PointerEvent) => dragging.current && setFromEvent(e.clientX),
          onPointerUp: () => (dragging.current = false),
          onPointerCancel: () => (dragging.current = false),
        }
      : {
          onPointerMove: (e: React.PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            pos.stop();
            setFromEvent(e.clientX);
          },
          onPointerLeave: () => {
            animate(pos, 50, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
          },
        };

  return (
    <div
      ref={ref}
      className={`relative select-none overflow-hidden has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ice ${mode === 'drag' ? 'cursor-ew-resize touch-pan-y' : ''} ${className ?? ''}`}
      {...handlers}
    >
      <Image src={after} alt={labels.after} fill sizes={sizes} className={imgClassName} style={{ objectPosition: focus }} draggable={false} />
      <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
        <Image src={before} alt={labels.before} fill sizes={sizes} className={imgClassName} style={{ objectPosition: focus }} draggable={false} />
      </motion.div>

      {/* Séparation */}
      <motion.div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)]" style={{ left }}>
        {mode === 'drag' && (
          <span className="absolute left-1/2 top-1/2 flex h-12 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1 rounded-full bg-white shadow-lg">
            <span className="h-4 w-px bg-navy-800/50" />
            <span className="h-4 w-px bg-navy-800/50" />
          </span>
        )}
      </motion.div>

      <span className="pointer-events-none absolute left-2 top-2 sm:left-3 sm:top-3 rounded-full bg-navy-900/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] sm:px-3 sm:py-1 sm:text-[11px] sm:tracking-[0.16em] text-white backdrop-blur">
        {labels.before}
      </span>
      <span className="pointer-events-none absolute right-2 top-2 sm:right-3 sm:top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] sm:px-3 sm:py-1 sm:text-[11px] sm:tracking-[0.16em] text-navy-900 backdrop-blur">
        {labels.after}
      </span>

      {mode === 'drag' && (
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => {
            pos.stop();
            pos.set(Number(e.target.value));
          }}
          aria-label={labels.slider}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-0"
          style={{ pointerEvents: 'none' }}
        />
      )}
    </div>
  );
}
