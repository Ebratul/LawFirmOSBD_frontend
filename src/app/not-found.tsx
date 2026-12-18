import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';

export default async function NotFound() {
  const t = await getTranslations('common');
  return (
    <main className="mx-auto grid max-w-md justify-items-start gap-4 px-4 py-24">
      <h1>{t('notFoundTitle')}</h1>
      <p className="text-muted">{t('notFoundText')}</p>
      <Link href="/dashboard" className={buttonClass()}>
        {t('goHome')}
      </Link>
    </main>
  );
}
