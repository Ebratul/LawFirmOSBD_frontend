import { useFormatter, useTranslations } from 'next-intl';
import { TAKA } from '@/lib/format';
import type { Entitlements } from '@/lib/types';
import { SubscriptionPill } from './status-pill';

export function PlanSummary({ status, plan, periodEnd }: Entitlements) {
  const t = useTranslations('subscription');
  const tc = useTranslations('common');
  const format = useFormatter();
  const price = plan?.monthlyPricePoisha ?? 0;
  const date = periodEnd && format.dateTime(new Date(periodEnd), { dateStyle: 'long' });
  const ended = status === 'GRACE' || status === 'EXPIRED';
  return (
    <div className="grid justify-items-start gap-2">
      <p className="text-2xl leading-[1.3] font-semibold">{plan?.name ?? tc('none')}</p>
      <SubscriptionPill status={status} />
      {date && <p>{ended ? t('endedOn', { date }) : t('until', { date })}</p>}
      {plan && (
        <p className="text-muted">{price === 0 ? t('free') : t('price', { price: format.number(price / 100, TAKA) })}</p>
      )}
    </div>
  );
}
