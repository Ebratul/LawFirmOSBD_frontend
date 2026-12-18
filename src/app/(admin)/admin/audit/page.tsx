import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Card, PageHeader } from '@/components/card';
import { Pagination } from '@/components/pagination';
import { AuditList } from '@/features/admin/audit-list';
import { adminGet } from '@/lib/api-server';
import { pageNumber } from '@/lib/format';
import type { Audit } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('admin'))('auditTitle') };
}

export default async function AdminAuditPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = pageNumber((await searchParams).page);
  const { data, meta } = await adminGet<Audit[]>(`/audit?page=${page}&limit=${LIMIT}`);
  const t = await getTranslations('admin');
  return (
    <>
      <PageHeader title={t('auditTitle')} description={t('auditText')} />
      <Card>
        {data.length === 0 ? <p className="text-muted">{t('auditEmpty')}</p> : <AuditList items={data} />}
      </Card>
      <Pagination path="/admin/audit" page={page} pages={Math.ceil((meta?.total ?? 0) / LIMIT)} />
    </>
  );
}
