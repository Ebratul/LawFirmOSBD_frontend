import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { PageHeader } from '@/components/card';
import { StatusPill } from '@/components/status';
import { adminGet } from '@/lib/api-server';
import { TAKA } from '@/lib/format';
import type { Plan } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('admin'))('plansTitle') };
}

export default async function AdminPlansPage() {
  const { data: plans } = await adminGet<Plan[]>('/plans');
  const t = await getTranslations('admin');
  const ts = await getTranslations('subscription');
  const format = await getFormatter();
  return (
    <>
      <PageHeader
        title={t('plansTitle')}
        description={t('plansText')}
        action={
          <Link href="/admin/plans/new" className={buttonClass()}>
            <Plus aria-hidden className="size-5" />
            {t('newPlan')}
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
        {plans.map((plan) => (
          <section key={plan.id} className="flex flex-col items-start gap-2 rounded-card border border-line bg-white p-4 sm:p-6">
            <h2>{plan.name}</h2>
            <StatusPill tone={plan.isActive ? 'success' : 'pending'}>{plan.isActive ? t('planActive') : t('planInactive')}</StatusPill>
            <p className="text-lg font-semibold">
              {plan.monthlyPricePoisha === 0 ? (plan.isTrial ? ts('free') : t('noPrice')) : ts('price', { price: format.number(plan.monthlyPricePoisha / 100, TAKA) })}
            </p>
            <p className="text-muted">{t('featureCount', { count: plan.features.length })}</p>
            <p className="text-muted">{t('firmCount', { count: plan.firmCount })}</p>
            {plan.isTrial && <p className="text-sm text-muted">{t('planTrial')}</p>}
            <Link href={`/admin/plans/${plan.id}`} aria-label={t('editPlan', { name: plan.name })} className={`${buttonClass('secondary')} mt-auto w-full`}>
              {t('edit')}
            </Link>
          </section>
        ))}
      </div>
    </>
  );
}
