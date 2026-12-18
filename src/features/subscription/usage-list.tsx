import { useTranslations } from 'next-intl';
import { StatusPill } from '@/components/status';
import type { FeatureAccess } from '@/lib/types';

/** Share of a limit at which the reader is warned. */
const NEARLY_FULL = 0.8;

export function UsageList({ features }: { features: FeatureAccess[] }) {
  const t = useTranslations('subscription');
  const tf = useTranslations('features');
  return (
    <ul className="grid gap-5">
      {features.map(({ key, limit, used }) => {
        const amount = used ?? 0;
        const share = limit === null ? 0 : limit === 0 ? 1 : Math.min(amount / limit, 1);
        return (
          <li key={key} className="grid gap-2">
            <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p className="font-medium">{tf(key)}</p>
              {share >= 1 ? (
                <StatusPill tone="danger">{t('full')}</StatusPill>
              ) : (
                share >= NEARLY_FULL && <StatusPill tone="pending">{t('nearlyFull')}</StatusPill>
              )}
            </div>
            {limit !== null && (
              <div aria-hidden className="h-2 overflow-hidden rounded-full bg-green-tint">
                <div className={`h-full rounded-full ${share >= 1 ? 'bg-red' : share >= NEARLY_FULL ? 'bg-gold' : 'bg-green'}`} style={{ width: `${share * 100}%` }} />
              </div>
            )}
            <p className="text-sm text-muted">
              {limit === null ? t('usedNoLimit', { used: amount }) : t('usedOf', { used: amount, limit })}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
