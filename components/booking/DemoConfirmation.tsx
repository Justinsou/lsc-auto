'use client';

import { useSearchParams } from 'next/navigation';
import type { Dict, Locale } from '@/lib/i18n';
import { isServiceId, SERVICES } from '@/lib/services';
import { ConfirmationView, type ConfirmationState } from './ConfirmationView';

/** Démo statique (GitHub Pages) : la confirmation est reconstruite à partir de l'URL — service et créneau seulement. */
export function DemoConfirmation({ t, locale }: { t: Dict; locale: Locale }) {
  const params = useSearchParams();
  const service = params.get('service');
  const date = params.get('date') ?? '';
  const time = params.get('time') ?? '';
  const valid = params.get('demo') === '1' && isServiceId(service) && /^\d{4}-\d{2}-\d{2}$/.test(date) && /^\d{2}:\d{2}$/.test(time);

  const state: ConfirmationState = valid
    ? {
        kind: 'confirmed',
        details: {
          serviceId: service,
          durationMin: SERVICES[service].durationMin,
          date,
          time,
          depositCents: SERVICES[service].depositCents,
          ref: `DEMO-${date.slice(5).replace('-', '')}${time.replace(':', '')}`,
          demo: true,
        },
      }
    : { kind: 'missing' };

  return <ConfirmationView t={t} locale={locale} state={state} />;
}
