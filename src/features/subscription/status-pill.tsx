import { useTranslations } from 'next-intl';
import { StatusPill } from '@/components/status';
import type { SubscriptionStatus } from '@/lib/types';

const TONE = { TRIAL: 'pending', ACTIVE: 'success', GRACE: 'pending', EXPIRED: 'danger' } as const;

export function SubscriptionPill({ status }: { status: SubscriptionStatus }) {
  const t = useTranslations('subscription');
  return <StatusPill tone={TONE[status]}>{t(status)}</StatusPill>;
}
