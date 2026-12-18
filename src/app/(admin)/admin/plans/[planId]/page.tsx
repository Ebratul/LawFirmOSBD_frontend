import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/card';
import { PlanForm } from '@/features/admin/plan-form';
import { adminGet } from '@/lib/api-server';
import type { Feature, Plan } from '@/lib/types';

export default async function EditPlanPage({ params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  const { data: plans } = await adminGet<Plan[]>('/plans');
  const { data: features } = await adminGet<Feature[]>('/features');
  const plan = plans.find((item) => item.id === planId) ?? notFound();
  const t = await getTranslations('admin');
  return (
    <>
      <PageHeader title={t('editPlan', { name: plan.name })} description={t('firmCount', { count: plan.firmCount })} />
      <PlanForm features={features} plan={plan} />
    </>
  );
}
