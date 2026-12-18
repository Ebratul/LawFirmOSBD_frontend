import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { Field, SelectField } from '@/components/field';
import { Pagination } from '@/components/pagination';
import { UploadButton } from '@/features/documents/document-dialogs';
import { DocumentList } from '@/features/documents/document-list';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { pageNumber } from '@/lib/format';
import { DOCUMENT_CATEGORIES, type DocumentRow } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('documents'))('title') };
}

interface Props {
  searchParams: Promise<{ search?: string; category?: string; archived?: string; page?: string }>;
}

export default async function DocumentsPage({ searchParams }: Props) {
  const me = await getMe();
  if (!allows(me, 'document:read')) redirect('/dashboard');
  const locked = await lockedSection('documents');
  if (locked) return locked;

  const params = await searchParams;
  const page = pageNumber(params.page);
  const search = String(params.search ?? '').trim().slice(0, 100);
  const category = DOCUMENT_CATEGORIES.find((item) => item === params.category) ?? '';
  const archived = params.archived === 'true';
  const query = { ...(search && { search }), ...(category && { category }), ...(archived && { archived: 'true' }) };
  const { data, meta } = await apiGet<DocumentRow[]>(`/documents?${new URLSearchParams({ ...query, page: String(page), limit: String(LIMIT) })}`);
  const canWrite = allows(me, 'document:write');
  const t = await getTranslations('documents');
  const tc = await getTranslations('common');
  const tk = await getTranslations('documentCategories');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} action={canWrite && <UploadButton />} />
      <Card>
        <form className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_200px_180px_auto]">
          <Field name="search" type="search" defaultValue={search} label={t('searchLabel')} />
          <SelectField name="category" defaultValue={category} label={t('category')}>
            <option value="">{tc('all')}</option>
            {DOCUMENT_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {tk(item)}
              </option>
            ))}
          </SelectField>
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
        {data.length === 0 && <p className="text-muted">{search || category || archived ? t('noMatch') : t('empty')}</p>}
        <DocumentList documents={data} canWrite={canWrite} />
      </Card>
      <Pagination path="/documents" page={page} pages={Math.ceil((meta?.total ?? 0) / LIMIT)} query={query} />
    </>
  );
}
