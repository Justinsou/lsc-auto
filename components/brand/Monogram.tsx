'use client';

import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useId, useRef } from 'react';
import { MONOGRAM } from './monogram-data';

type Props = {
  className?: string;
  color?: string;
  /** Anime le tracé (contour qui se dessine, puis remplissage). */
  draw?: boolean;
  delay?: number;
  title?: string;
  onDrawn?: () => void;
};

/** Monogramme LSC : L, S, C en diagonale, entrelacés avec un jour transparent. */
export function Monogram({ className, color = 'currentColor', draw = false, delay = 0, title = 'LSC Auto', onDrawn }: Props) {
  const uid = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const animate = draw && !reduce;
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const { box, letters, gap } = MONOGRAM;

  return (
    <svg ref={ref} viewBox={MONOGRAM.viewBox} className={className} role={title ? 'img' : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true} fill="none">
      <defs>
        {letters.map((l, i) =>
          l.above.length ? (
            <mask key={i} id={`${uid}m${i}`} maskUnits="userSpaceOnUse" x={box.x} y={box.y} width={box.w} height={box.h}>
              <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#fff" />
              {l.above.map((j) => (
                <path key={j} d={letters[j].d} fill="#000" stroke="#000" strokeWidth={gap * 2} strokeLinejoin="round" />
              ))}
            </mask>
          ) : null
        )}
      </defs>
      <g transform={MONOGRAM.transform}>
        {letters.map((l, i) => (
          <motion.path
            key={l.ch}
            d={l.d}
            mask={l.above.length ? `url(#${uid}m${i})` : undefined}
            stroke={color}
            strokeWidth={animate ? 1.2 : 0}
            initial={animate ? { pathLength: 0, fillOpacity: 0 } : false}
            animate={animate && inView ? { pathLength: 1, fillOpacity: 1 } : undefined}
            style={{ fill: color }}
            transition={{
              pathLength: { duration: 1.3, ease: [0.65, 0, 0.35, 1], delay: delay + i * 0.18 },
              fillOpacity: { duration: 0.6, ease: 'easeOut', delay: delay + 0.95 + i * 0.18 },
            }}
            onAnimationComplete={i === letters.length - 1 ? onDrawn : undefined}
          />
        ))}
      </g>
    </svg>
  );
}
