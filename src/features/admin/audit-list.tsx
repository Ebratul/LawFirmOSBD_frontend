import { useFormatter, useTranslations } from 'next-intl';
import { FEATURE_KEYS, type Audit, type FeatureKey } from '@/lib/types';

const isFeature = (value: string): value is FeatureKey => FEATURE_KEYS.includes(value as FeatureKey);

export function AuditList({ items }: { items: Audit[] }) {
  const t = useTranslations('audit');
  const ta = useTranslations('admin');
  const tf = useTranslations('features');
  const format = useFormatter();

  function describe({ action, metadata }: Audit): string {
    const { firm = '', plan = '', feature: key = '', enabled, periodEnd } = metadata;
    const feature = isFeature(key) ? tf(key) : key;
    switch (action) {
      case 'admin.signed_in':
        return t('admin_signed_in');
      case 'firm.suspended':
        return t('firm_suspended', { firm });
      case 'firm.activated':
        return t('firm_activated', { firm });
      case 'subscription.changed': {
        const date = periodEnd ? format.dateTime(new Date(`${periodEnd}T12:00:00+06:00`), { dateStyle: 'medium' }) : '';
        return t('subscription_changed', { firm, plan, date });
      }
      case 'override.set':
        return enabled === 'true' ? t('override_on', { firm, feature }) : t('override_off', { firm, feature });
      case 'override.removed':
        return t('override_removed', { firm, feature });
      case 'feature.switched_on':
        return t('feature_switched_on', { feature });
      case 'feature.switched_off':
        return t('feature_switched_off', { feature });
      case 'plan.created':
        return t('plan_created', { plan });
      case 'plan.updated':
        return t('plan_updated', { plan });
    }
  }

  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="py-3 first:pt-0 last:pb-0">
          <p className="break-words">
            <span className="font-semibold">{item.admin.name}</span> {describe(item)}
          </p>
          <p className="text-sm text-muted">
            <time dateTime={item.createdAt}>{format.dateTime(new Date(item.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}</time>
            {item.metadata.reason && ` · ${ta('auditReason', { reason: item.metadata.reason })}`}
          </p>
        </li>
      ))}
    </ul>
  );
}
