import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { Field, SelectField } from '@/components/field';
import { Pagination } from '@/components/pagination';
import { AddClientButton } from '@/features/clients/client-dialog';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { formatPhone, pageNumber } from '@/lib/format';
import type { ClientRow } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('clients'))('title') };
}

interface Props {
  searchParams: Promise<{ search?: string; archived?: string; page?: string }>;
}

export default async function ClientsPage({ searchParams }: Props) {
  const locked = await lockedSection('clients');
  if (locked) return locked;

  const params = await searchParams;
  const page = pageNumber(params.page);
  const search = String(params.search ?? '').trim().slice(0, 100);
  const archived = params.archived === 'true';
  const query = { ...(search && { search }), ...(archived && { archived: 'true' }) };
  const { data, meta } = await apiGet<ClientRow[]>(
    `/clients?${new URLSearchParams({ ...query, page: String(page), limit: String(LIMIT) })}`,
  );
  const me = await getMe();
  const t = await getTranslations('clients');
  const tc = await getTranslations('common');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} action={allows(me, 'client:write') && <AddClientButton />} />
      <Card>
        <form className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_200px_auto]">
          <Field name="search" type="search" defaultValue={search} label={t('searchLabel')} />
          <SelectField name="archived" defaultValue={String(archived)} label={t('show')}>
            <option value="false">{t('current')}</option>
            <option value="true">{t('archived')}</option>
          </SelectField>
          <button type="submit" className={buttonClass('secondary')}>
            <Search aria-hidden className="size-5" />
            {tc('search')}
          </button>
        </form>
      </Card>
      <Card>
        {data.length === 0 && <p className="text-muted">{search || archived ? t('noMatch') : t('empty')}</p>}
        <ul className="divide-y divide-line">
          {data.map((client) => (
            <li key={client.id} className="relative grid items-center gap-x-4 gap-y-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_160px_180px]">
              <Link href={`/clients/${client.id}`} className="truncate font-semibold text-green after:absolute after:inset-0 hover:underline">
                {client.name}
              </Link>
              <p className="text-muted tabular-nums">{client.phone && formatPhone(client.phone)}</p>
              <p className="text-muted">{client.openCaseCount > 0 ? t('openCases', { count: client.openCaseCount }) : t('noCases')}</p>
            </li>
          ))}
        </ul>
      </Card>
      <Pagination path="/clients" page={page} pages={Math.ceil((meta?.total ?? 0) / LIMIT)} query={query} />
    </>
  );
}
