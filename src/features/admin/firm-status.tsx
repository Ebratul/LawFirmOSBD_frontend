import { useTranslations } from 'next-intl';
import { StatusPill } from '@/components/status';
import { SubscriptionPill } from '@/features/subscription/status-pill';
import type { SubscriptionStatus } from '@/lib/types';

/** Suspension matters more than the subscription, so it is shown instead of it. */
export function FirmStatus({ status, subscription }: { status: 'ACTIVE' | 'SUSPENDED'; subscription: SubscriptionStatus }) {
  const t = useTranslations('admin');
  if (status === 'SUSPENDED') return <StatusPill tone="danger">{t('SUSPENDED')}</StatusPill>;
  return <SubscriptionPill status={subscription} />;
}
