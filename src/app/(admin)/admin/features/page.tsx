import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/card';
import { GlobalSwitches } from '@/features/admin/global-switches';
import { adminGet } from '@/lib/api-server';
import type { Feature } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('admin'))('globalTitle') };
}

export default async function AdminFeaturesPage() {
  const { data: features } = await adminGet<Feature[]>('/features');
  const t = await getTranslations('admin');
  return (
    <>
      <PageHeader title={t('globalTitle')} description={t('globalText')} />
      <GlobalSwitches features={features} />
    </>
  );
}
