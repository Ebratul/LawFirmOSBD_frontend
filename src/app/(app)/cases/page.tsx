import { Plus, Search } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { Field, SelectField } from '@/components/field';
import { Pagination } from '@/components/pagination';
import { CaseList } from '@/features/cases/case-list';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay, pageNumber } from '@/lib/format';
import { CASE_CATEGORIES, type CaseRow } from '@/lib/types';

const LIMIT = 20;
const STATUSES = ['OPEN', 'CLOSED', 'ALL'] as const;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('cases'))('title') };
}

interface Props {
  searchParams: Promise<{ search?: string; status?: string; category?: string; who?: string; page?: string }>;
}

export default async function CasesPage({ searchParams }: Props) {
  const locked = await lockedSection('cases');
  if (locked) return locked;

  const me = await getMe();
  const params = await searchParams;
  const page = pageNumber(params.page);
  const search = String(params.search ?? '').trim().slice(0, 100);
  const status = STATUSES.find((item) => item === params.status) ?? 'OPEN';
  const category = CASE_CATEGORIES.find((item) => item === params.category) ?? '';
  const mine = params.who === 'me';
  const { data, meta } = await apiGet<CaseRow[]>(
    `/cases?${new URLSearchParams({
      ...(search && { search }),
      ...(status !== 'ALL' && { status }),
      ...(category && { category }),
      ...(mine && { responsibleId: me.user.id }),
      page: String(page),
      limit: String(LIMIT),
    })}`,
  );
  const filtered = search !== '' || category !== '' || mine || status !== 'OPEN';
  const query = { ...(search && { search }), status, ...(category && { category }), ...(mine && { who: 'me' }) };
  const t = await getTranslations('cases');
  const tc = await getTranslations('common');
  const tk = await getTranslations('categories');
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        action={
          allows(me, 'case:write') && (
            <Link href="/cases/new" className={buttonClass()}>
              <Plus aria-hidden className="size-5" />
              {t('add')}
            </Link>
          )
        }
      />
      <Card>
        <form className="grid gap-4 sm:grid-cols-3 xl:grid-cols-[minmax(0,1fr)_150px_170px_130px_auto]">
          <div className="sm:col-span-3 xl:col-span-1">
            <Field name="search" type="search" defaultValue={search} placeholder={t('searchHint')} label={t('searchLabel')} />
          </div>
          <SelectField name="status" defaultValue={status} label={t('statusLabel')}>
            <option value="OPEN">{t('OPEN')}</option>
            <option value="CLOSED">{t('CLOSED')}</option>
            <option value="ALL">{tc('all')}</option>
          </SelectField>
          <SelectField name="category" defaultValue={category} label={t('category')}>
            <option value="">{tc('all')}</option>
            {CASE_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {tk(item)}
              </option>
            ))}
          </SelectField>
          <SelectField name="who" defaultValue={mine ? 'me' : ''} label={t('who')}>
            <option value="">{t('everyone')}</option>
            <option value="me">{t('mine')}</option>
          </SelectField>
          <button type="submit" className={`${buttonClass('secondary')} self-end sm:col-span-3 xl:col-span-1`}>
            <Search aria-hidden className="size-5" />
            {tc('search')}
          </button>
        </form>
      </Card>
      <Card>
        {data.length === 0 && <p className="text-muted">{filtered ? t('noMatch') : t('empty')}</p>}
        <CaseList cases={data} today={dhakaDay(new Date())} />
      </Card>
      <Pagination path="/cases" page={page} pages={Math.ceil((meta?.total ?? 0) / LIMIT)} query={query} />
    </>
  );
}
