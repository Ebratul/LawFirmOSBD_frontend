import { useTranslations } from 'next-intl';
import { StatusPill } from '@/components/status';
import type { Hearing } from '@/lib/types';

const TONE = { SCHEDULED: 'pending', HELD: 'success', ADJOURNED: 'pending', CANCELLED: 'neutral' } as const;

export function HearingStatus({ hearing, today }: { hearing: Hearing; today: string }) {
  const t = useTranslations('hearings');
  if (hearing.status === 'SCHEDULED' && hearing.date < today) return <StatusPill tone="danger">{t('resultMissing')}</StatusPill>;
  return <StatusPill tone={TONE[hearing.status]}>{t(hearing.status)}</StatusPill>;
}
