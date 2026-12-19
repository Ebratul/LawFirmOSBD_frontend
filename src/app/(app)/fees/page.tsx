import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { Field } from '@/components/field';
import { Pagination } from '@/components/pagination';
import { TabLinks } from '@/components/tab-links';
import { DueList, PaymentList } from '@/features/fees/fee-lists';
import { MoneyStats } from '@/features/fees/money-stats';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { isDay, pageNumber } from '@/lib/format';
import type { Due, Payment } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('fees'))('title') };
}

interface Props {
  searchParams: Promise<{ view?: string; search?: string; from?: string; to?: string; page?: string }>;
}

export default async function FeesPage({ searchParams }: Props) {
  const me = await getMe();
  if (!allows(me, 'payment:receive')) redirect('/dashboard');
  const locked = await lockedSection('fees');
  if (locked) return locked;

  const params = await searchParams;
  const page = pageNumber(params.page);
  const search = String(params.search ?? '').trim().slice(0, 100);
  // A person who does not keep the accounts sees only the money they took. The API makes sure of it.
  const keepsAccounts = allows(me, 'fee:read');
  const showPayments = !keepsAccounts || params.view === 'payments';
  const from = showPayments && isDay(params.from) ? params.from : '';
  // Two dates the wrong way round would find nothing, so the second is left out.
  const to = showPayments && isDay(params.to) && params.to >= from ? params.to : '';
  const filters = { ...(search && { search }), ...(from && { from }), ...(to && { to }) };
  const paging = new URLSearchParams({ ...filters, page: String(page), limit: String(LIMIT) });
  const [dues, payments] = await Promise.all([
    showPayments ? undefined : apiGet<Due[]>(`/fees/dues?${paging}`),
    showPayments ? apiGet<Payment[]>(`/fee-payments?${paging}`) : undefined,
  ]);
  const total = (dues ?? payments)?.meta?.total ?? 0;
  const t = await getTranslations('fees');
  const tc = await getTranslations('common');
  return (
    <>
      <PageHeader title={t('title')} description={keepsAccounts ? t('description') : t('myDescription')} />
      {keepsAccounts && (
        <>
          <MoneyStats />
          <TabLinks
            label={t('viewLabel')}
            tabs={[
              { href: '/fees', label: t('viewDues'), current: !showPayments },
              { href: '/fees?view=payments', label: t('viewPayments'), current: showPayments },
            ]}
          />
        </>
      )}
      <Card>
        {/* The key empties the fields when the other list is opened. */}
        <form key={params.view} className={`grid gap-4 ${showPayments ? 'items-start sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_180px_auto]' : 'items-end sm:grid-cols-[minmax(0,1fr)_auto]'}`}>
          {showPayments && <input type="hidden" name="view" value="payments" />}
          <Field name="search" type="search" defaultValue={search} label={showPayments ? t('searchPayments') : t('searchDues')} hint={showPayments ? t('searchHint') : undefined} />
          {showPayments && (
            <>
              <Field name="from" type="date" defaultValue={from} label={t('from')} />
              <Field name="to" type="date" defaultValue={to} label={t('to')} />
            </>
          )}
          <button type="submit" className={`${buttonClass('secondary')} ${showPayments ? 'xl:mt-[29.6px]' : ''}`}>
            <Search aria-hidden className="size-5" />
            {tc('search')}
          </button>
        </form>
      </Card>
      <Card title={keepsAccounts ? undefined : t('myPayments')}>
        {total === 0 && <p className="text-muted">{search || from || to ? t('noMatch') : !keepsAccounts ? t('myEmpty') : showPayments ? t('paymentsEmpty') : t('duesEmpty')}</p>}
        {dues && <DueList dues={dues.data} canWrite={allows(me, 'fee:write')} />}
        {payments && <PaymentList payments={payments.data} />}
      </Card>
      <Pagination path="/fees" page={page} pages={Math.ceil(total / LIMIT)} query={{ ...(showPayments && { view: 'payments' }), ...filters }} />
    </>
  );
}
