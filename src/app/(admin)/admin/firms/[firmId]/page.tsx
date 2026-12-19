import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { Card, PageHeader } from '@/components/card';
import { Notice } from '@/components/status';
import { FeatureControl } from '@/features/admin/feature-control';
import { FirmStatus } from '@/features/admin/firm-status';
import { SubscriptionEditor } from '@/features/admin/subscription-editor';
import { SuspendButton } from '@/features/admin/suspend-button';
import { PlanSummary } from '@/features/subscription/plan-summary';
import { adminGet } from '@/lib/api-server';
import { dhakaDay, formatPhone } from '@/lib/format';
import type { AdminFirm, Plan } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('admin'))('firmsTitle') };
}

/** One month after the current end, or after today if it has already ended. */
function nextPeriodEnd(periodEnd: string | null, today: Date): string {
  const from = periodEnd && Date.parse(periodEnd) > today.getTime() ? new Date(periodEnd) : today;
  return dhakaDay(new Date(from.getTime() + 30 * 86_400_000));
}

export default async function AdminFirmPage({ params }: { params: Promise<{ firmId: string }> }) {
  const { firmId } = await params;
  const path = encodeURIComponent(firmId);
  const { data: firm } = await adminGet<AdminFirm>(`/firms/${path}`);
  const { data: plans } = await adminGet<Plan[]>('/plans');
  const t = await getTranslations('admin');
  const format = await getFormatter();
  const { entitlements } = firm;
  const today = new Date();
  return (
    <>
      <PageHeader
        title={firm.name}
        description={t('joined', { date: format.dateTime(new Date(firm.createdAt), { dateStyle: 'long' }) })}
        action={<FirmStatus status={firm.status} subscription={entitlements.status} />}
      />
      {firm.deletionDueAt && (
        <Notice tone="danger">
          {t(firm.status === 'SUSPENDED' ? 'deletionHeld' : 'deletionPending', {
            date: format.dateTime(new Date(firm.deletionDueAt), { dateStyle: 'long' }),
          })}
        </Notice>
      )}
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <Card title={t('subscription')}>
          <PlanSummary {...entitlements} />
          <div className="mt-4">
            <SubscriptionEditor
              firmId={firm.id}
              plans={plans.filter((plan) => plan.isActive || plan.id === entitlements.plan?.id)}
              currentPlanId={entitlements.plan?.id}
              suggestedEnd={nextPeriodEnd(entitlements.periodEnd, today)}
              today={dhakaDay(today)}
            />
          </div>
        </Card>
        <Card title={t('owners')}>
          <ul className="divide-y divide-line">
            {firm.owners.map((owner) => (
              <li key={owner.phone} className="py-3 first:pt-0 last:pb-0">
                <p className="font-semibold">{owner.name}</p>
                <p className="text-muted tabular-nums">{formatPhone(owner.phone)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-line pt-4">
            <SuspendButton firmId={firm.id} name={firm.name} suspended={firm.status === 'SUSPENDED'} />
          </div>
        </Card>
      </div>
      <FeatureControl firmId={firm.id} features={entitlements.features} overrides={firm.overrides} today={dhakaDay(today)} />
    </>
  );
}
