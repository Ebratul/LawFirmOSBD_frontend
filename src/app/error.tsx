'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { startTransition } from 'react';
import { Button } from '@/components/button';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations('common');
  const router = useRouter();
  return (
    <main className="mx-auto grid max-w-md justify-items-start gap-4 px-4 py-24">
      <h1>{t('errorTitle')}</h1>
      <p className="text-muted">{t('errorText')}</p>
      <Button onClick={() => startTransition(() => { router.refresh(); reset(); })}>{t('retry')}</Button>
    </main>
  );
}
