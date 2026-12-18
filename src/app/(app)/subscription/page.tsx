import { CircleCheck, Lock } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { Card, PageHeader } from '@/components/card';
import { PlanSummary } from '@/features/subscription/plan-summary';
import { UsageList } from '@/features/subscription/usage-list';
import { allows, apiGet, getMe } from '@/lib/api-server';
import type { Entitlements } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('subscription'))('title') };
}

export default async function SubscriptionPage() {
  if (!allows(await getMe(), 'subscription:read')) redirect('/dashboard');
  const { data } = await apiGet<Entitlements>('/subscription');
  const t = await getTranslations('subscription');
  const tf = await getTranslations('features');
  return (
    <>
      <PageHeader title={t('title')} />
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <Card title={t('plan')}>
          <PlanSummary {...data} />
          <p className="mt-4 border-t border-line pt-4 text-muted">{t('change')}</p>
        </Card>
        <Card title={t('usage')}>
          <UsageList features={data.features.filter((feature) => feature.kind !== 'SWITCH' && feature.enabled)} />
        </Card>
      </div>
      <Card title={t('features')}>
        <ul className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.features
            .filter((feature) => feature.kind === 'SWITCH')
            .map(({ key, enabled }) => {
              const Icon = enabled ? CircleCheck : Lock;
              return (
                <li key={key} className="flex min-h-11 items-center gap-3 border-b border-line py-2">
                  <Icon aria-hidden className={`size-5 shrink-0 ${enabled ? 'text-green' : 'text-muted'}`} />
                  <span className={`mr-auto ${enabled ? '' : 'text-muted'}`}>{tf(key)}</span>
                  <span className="text-sm text-muted">{enabled ? t('included') : t('notIncluded')}</span>
                </li>
              );
            })}
        </ul>
      </Card>
    </>
  );
}
