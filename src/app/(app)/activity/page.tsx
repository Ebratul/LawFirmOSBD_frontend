import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { ActivityList } from '@/features/activity/activity-list';
import { allows, apiGet, getMe } from '@/lib/api-server';
import type { Activity } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('activity'))('title') };
}

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  if (!allows(await getMe(), 'activity:read')) redirect('/dashboard');
  const page = Math.min(Math.max(Math.trunc(Number((await searchParams).page)) || 1, 1), 10_000);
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
      {pages > 1 && (
        <nav aria-label={t('title')} className="flex items-center gap-4">
          {page > 1 && <Link href={`/activity?page=${page - 1}`} className={buttonClass('secondary')}>{t('newer')}</Link>}
          <p className="text-muted">{t('page', { page, pages })}</p>
          {page < pages && <Link href={`/activity?page=${page + 1}`} className={buttonClass('secondary')}>{t('older')}</Link>}
        </nav>
      )}
    </>
  );
}
