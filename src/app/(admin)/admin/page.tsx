import { Building2, Clock, CreditCard, Wallet } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card, PageHeader } from '@/components/card';
import { StatusPill } from '@/components/status';
import { linkClass } from '@/features/auth/auth-heading';
import { adminGet } from '@/lib/api-server';
import { TAKA } from '@/lib/format';
import type { Overview } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('nav'))('adminOverview') };
}

export default async function AdminOverviewPage() {
  const { data } = await adminGet<Overview>('/overview');
  const t = await getTranslations('admin');
  const ts = await getTranslations('subscription');
  const tn = await getTranslations('nav');
  const tc = await getTranslations('common');
  const format = await getFormatter();

  const stats = [
    { icon: Building2, label: t('totalFirms'), value: format.number(data.firms.total), href: '/admin/firms' },
    { icon: CreditCard, label: t('payingFirms'), value: format.number(data.firms.active), href: '/admin/firms?status=ACTIVE' },
    { icon: Clock, label: t('trialFirms'), value: format.number(data.firms.trial), href: '/admin/firms?status=TRIAL' },
    { icon: Wallet, label: t('expected'), value: format.number(data.expectedMonthlyPoisha / 100, TAKA), href: '/admin/plans', note: t('expectedNote') },
  ];
  const attention = [
    { label: ts('GRACE'), count: data.firms.grace, status: 'GRACE', tone: 'pending' },
    { label: ts('EXPIRED'), count: data.firms.expired, status: 'EXPIRED', tone: 'danger' },
    { label: t('SUSPENDED'), count: data.firms.suspended, status: 'SUSPENDED', tone: 'danger' },
  ] as const;

  return (
    <>
      <PageHeader title={tn('adminOverview')} />
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, href, note }) => (
          <Link key={label} href={href} className="grid content-start gap-2 rounded-card border border-line bg-white p-4 hover:border-green sm:p-6">
            <span className="flex items-center gap-2 font-medium text-muted">
              <Icon aria-hidden className="size-5 shrink-0 text-green" />
              {label}
            </span>
            <strong className="text-[28px] leading-[1.3] font-semibold">{value}</strong>
            {note && <small className="text-sm text-muted">{note}</small>}
          </Link>
        ))}
      </div>
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-3">
        <Card title={t('attention')}>
          <ul className="divide-y divide-line">
            {attention.map(({ label, count, status, tone }) => (
              <li key={status} className="flex min-h-12 items-center justify-between gap-4">
                <Link href={`/admin/firms?status=${status}`} className={linkClass}>
                  {label}
                </Link>
                {count > 0 ? <StatusPill tone={tone}>{format.number(count)}</StatusPill> : <span className="text-muted">{tc('none')}</span>}
              </li>
            ))}
          </ul>
        </Card>
        <Card title={t('endingSoon')}>
          {data.endingSoon.length === 0 && <p className="text-muted">{t('endingNone')}</p>}
          <ul className="divide-y divide-line">
            {data.endingSoon.map((firm) => (
              <li key={firm.id} className="py-3 first:pt-0 last:pb-0">
                <Link href={`/admin/firms/${firm.id}`} className={linkClass}>
                  {firm.name}
                </Link>
                <p className="text-sm text-muted">
                  {firm.planName}, {ts('until', { date: format.dateTime(new Date(firm.periodEnd), { day: 'numeric', month: 'long' }) })}
                </p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title={t('usageMonth')}>
          <dl className="divide-y divide-line">
            {[[t('smsUsed'), data.usage.sms], [t('aiUsed'), data.usage.aiRequests]].map(([label, value]) => (
              <div key={label} className="flex min-h-12 items-center justify-between gap-4">
                <dt>{label}</dt>
                <dd className="font-semibold">{format.number(Number(value))}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
