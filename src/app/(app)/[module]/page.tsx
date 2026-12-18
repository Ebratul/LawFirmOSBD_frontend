import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Card, PageHeader } from '@/components/card';
import { UPCOMING, type Section } from '@/features/shell/nav-items';
import { lockedSection } from '@/features/shell/section-gate';

interface Props {
  params: Promise<{ module: string }>;
}

async function getSection(params: Props['params']): Promise<Section> {
  const { module: name } = await params;
  return UPCOMING.find((key) => key === name) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getTranslations('nav'))(await getSection(params)) };
}

/** Stands in for menu entries that are not built yet. A real route replaces it automatically. */
export default async function UpcomingPage({ params }: Props) {
  const section = await getSection(params);
  const locked = await lockedSection(section);
  if (locked) return locked;
  const name = (await getTranslations('nav'))(section);
  const t = await getTranslations('upcoming');
  return (
    <>
      <PageHeader title={name} />
      <Card title={t('title')}>
        <p className="text-muted">{t('text', { module: name })}</p>
      </Card>
    </>
  );
}
