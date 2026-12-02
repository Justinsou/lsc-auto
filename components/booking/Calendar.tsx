'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Icon } from '@/components/Icon';
import type { Locale } from '@/lib/i18n';

type Props = {
  locale: Locale;
  first: string; // première date réservable
  last: string; // dernière date réservable
  closedWeekdays: number[]; // 0 = dimanche
  value: string | null;
  onChange: (date: string) => void;
  labels: { prevMonth: string; nextMonth: string; weekdays: readonly string[] };
};

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export function Calendar({ locale, first, last, closedWeekdays, value, onChange, labels }: Props) {
  const start = value ?? first;
  const [view, setView] = useState(() => ({ y: +start.slice(0, 4), m: +start.slice(5, 7) - 1 }));
  const [dir, setDir] = useState(1);

  const minView = { y: +first.slice(0, 4), m: +first.slice(5, 7) - 1 };
  const maxView = { y: +last.slice(0, 4), m: +last.slice(5, 7) - 1 };
  const canPrev = view.y * 12 + view.m > minView.y * 12 + minView.m;
  const canNext = view.y * 12 + view.m < maxView.y * 12 + maxView.m;

  const days = useMemo(() => {
    const firstDow = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7; // lundi = 0
    const count = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
    const cells: ({ date: string; d: number; disabled: boolean } | null)[] = Array(firstDow).fill(null);
    for (let d = 1; d <= count; d++) {
      const date = iso(view.y, view.m, d);
      const dow = new Date(Date.UTC(view.y, view.m, d)).getUTCDay();
      cells.push({ date, d, disabled: date < first || date > last || closedWeekdays.includes(dow) });
    }
    return cells;
  }, [view, first, last, closedWeekdays]);

  const monthLabel = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(view.y, view.m, 1))
  );

  const go = (delta: number) => {
    setDir(delta);
    setView((v) => {
      const n = v.y * 12 + v.m + delta;
      return { y: Math.floor(n / 12), m: n % 12 };
    });
  };

  return (
    <div className="select-none">
      <div className="mb-5 flex items-center justify-between">
        <p className="h-display text-[22px] capitalize" aria-live="polite">
          {monthLabel}
        </p>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => go(-1)} disabled={!canPrev} aria-label={labels.prevMonth} className="grid size-11 place-items-center rounded-full border border-line transition hover:border-navy-800 disabled:opacity-30 disabled:hover:border-line">
            <Icon name="fleche" className="size-4 rotate-180" strokeWidth={2} />
          </button>
          <button type="button" onClick={() => go(1)} disabled={!canNext} aria-label={labels.nextMonth} className="grid size-11 place-items-center rounded-full border border-line transition hover:border-navy-800 disabled:opacity-30 disabled:hover:border-line">
            <Icon name="fleche" className="size-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[12px] font-semibold uppercase tracking-[0.08em] text-navy-800/45" aria-hidden>
        {labels.weekdays.map((w) => (
          <span key={w} className="py-2">
            {w}
          </span>
        ))}
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={`${view.y}-${view.m}`}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d * 40, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -40, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-7 gap-1"
          >
            {days.map((c, i) =>
              c ? (
                <button
                  key={c.date}
                  type="button"
                  disabled={c.disabled}
                  onClick={() => onChange(c.date)}
                  aria-pressed={value === c.date}
                  aria-label={new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(c.date + 'T12:00:00Z'))}
                  className={`relative grid aspect-square min-h-11 place-items-center rounded-xl text-[15px] font-medium transition-colors ${
                    c.disabled ? 'cursor-not-allowed text-navy-800/20 line-through decoration-navy-800/15' : value === c.date ? 'text-white' : 'text-navy-900 hover:bg-mist'
                  }`}
                >
                  {value === c.date && (
                    <motion.span layoutId="cal-selected" className="absolute inset-0 rounded-xl bg-navy-800" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                  )}
                  <span className="relative">{c.d}</span>
                </button>
              ) : (
                <span key={`e${i}`} />
              )
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
