import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { Field, SelectField } from '@/components/field';
import { Pagination } from '@/components/pagination';
import { FirmStatus } from '@/features/admin/firm-status';
import { adminGet } from '@/lib/api-server';
import { pageNumber } from '@/lib/format';
import type { AdminFirmRow } from '@/lib/types';

const LIMIT = 20;
const STATUSES = ['TRIAL', 'ACTIVE', 'GRACE', 'EXPIRED'] as const;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('admin'))('firmsTitle') };
}

interface Props {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}

export default async function AdminFirmsPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = pageNumber(params.page);
  const search = String(params.search ?? '').trim().slice(0, 100);
  const status = [...STATUSES, 'SUSPENDED'].find((item) => item === params.status) ?? '';
  const query = { ...(search && { search }), ...(status && { status }) };
  const { data, meta } = await adminGet<AdminFirmRow[]>(
    `/firms?${new URLSearchParams({ ...query, page: String(page), limit: String(LIMIT) })}`,
  );
  const t = await getTranslations('admin');
  const ts = await getTranslations('subscription');
  const format = await getFormatter();
  return (
    <>
      <PageHeader title={t('firmsTitle')} description={t('firmsText')} />
      <Card>
        <form className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_200px_auto]">
          <Field name="search" type="search" defaultValue={search} label={t('search')} />
          <SelectField name="status" defaultValue={status} label={t('status')}>
            <option value="">{t('allStatuses')}</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {ts(item)}
              </option>
            ))}
            <option value="SUSPENDED">{t('SUSPENDED')}</option>
          </SelectField>
          <button type="submit" className={buttonClass('secondary')}>
            <Search aria-hidden className="size-5" />
            {t('find')}
          </button>
        </form>
      </Card>
      <Card>
        {data.length === 0 && <p className="text-muted">{t('noFirms')}</p>}
        <ul className="divide-y divide-line">
          {data.map((firm) => (
            <li key={firm.id} className="relative grid items-center gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_140px_200px_130px]">
              <div className="min-w-0">
                <Link href={`/admin/firms/${firm.id}`} className="block truncate font-semibold text-green after:absolute after:inset-0 hover:underline">
                  {firm.name}
                </Link>
                <p className="text-sm text-muted">{t('memberCount', { count: firm.memberCount })}</p>
              </div>
              <p>{firm.planName}</p>
              <p className="text-muted">
                {firm.periodEnd && ts(firm.subscriptionStatus === 'GRACE' || firm.subscriptionStatus === 'EXPIRED' ? 'endedOn' : 'until', {
                    date: format.dateTime(new Date(firm.periodEnd), { dateStyle: 'medium' }),
                  })}
              </p>
              <div>
                <FirmStatus status={firm.status} subscription={firm.subscriptionStatus} />
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <Pagination path="/admin/firms" page={page} pages={Math.ceil((meta?.total ?? 0) / LIMIT)} query={query} />
    </>
  );
}
