import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/card';
import { PlanForm } from '@/features/admin/plan-form';
import { adminGet } from '@/lib/api-server';
import type { Feature } from '@/lib/types';

export default async function NewPlanPage() {
  const { data: features } = await adminGet<Feature[]>('/features');
  const t = await getTranslations('admin');
  return (
    <>
      <PageHeader title={t('newPlan')} />
      <PlanForm features={features} />
    </>
  );
}
