import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, PageHeader } from '@/components/card';
import { linkClass } from '@/features/auth/auth-heading';
import { UPCOMING, type UpcomingModule } from '@/features/shell/nav-items';
import { allows, getMe } from '@/lib/api-server';

interface Props {
  params: Promise<{ module: string }>;
}

async function getModule(params: Props['params']): Promise<UpcomingModule> {
  const { module: name } = await params;
  return Object.hasOwn(UPCOMING, name) ? (name as UpcomingModule) : notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getTranslations('nav'))(await getModule(params)) };
}

/** Stands in for menu entries that are not built yet. A real route replaces it automatically. */
export default async function UpcomingPage({ params }: Props) {
  const key = await getModule(params);
  const name = (await getTranslations('nav'))(key);
  const me = await getMe();
  const locked = !me.features.includes(UPCOMING[key]);
  const t = await getTranslations('upcoming');
  const ts = await getTranslations('subscription');
  if (locked) {
    const canSeePlan = allows(me, 'subscription:read');
    return (
      <>
        <PageHeader title={name} />
        <Card title={t('lockedTitle')}>
          <p className="text-muted">{canSeePlan ? t('lockedOwnerText', { module: name }) : t('lockedText', { module: name })}</p>
          {canSeePlan && (
            <Link href="/subscription" className={linkClass}>
              {ts('bannerLink')}
            </Link>
          )}
        </Card>
      </>
    );
  }
  return (
    <>
      <PageHeader title={name} />
      <Card title={t('title')}>
        <p className="text-muted">{t('text', { module: name })}</p>
      </Card>
    </>
  );
}
