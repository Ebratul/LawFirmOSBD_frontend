import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { Card, PageHeader } from '@/components/card';
import { Pagination } from '@/components/pagination';
import { ActivityList } from '@/features/activity/activity-list';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { pageNumber } from '@/lib/format';
import type { Activity } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('activity'))('title') };
}

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  if (!allows(await getMe(), 'activity:read')) redirect('/dashboard');
  const page = pageNumber((await searchParams).page);
  const { data, meta } = await apiGet<Activity[]>(`/activity?page=${page}&limit=${LIMIT}`);
  const pages = Math.max(Math.ceil((meta?.total ?? 0) / LIMIT), 1);
  if (page > pages) redirect(`/activity?page=${pages}`);
  const t = await getTranslations('activity');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <Card>
        <ActivityList items={data} />
      </Card>
      <Pagination path="/activity" page={page} pages={pages} />
    </>
  );
}
