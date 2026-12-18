'use client';

import { Languages } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useTransition } from 'react';
import { setLocale } from '@/i18n/actions';

export function LanguageSwitch() {
  const other = useLocale() === 'bn' ? 'en' : 'bn';
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      lang={other}
      disabled={pending}
      onClick={() => startTransition(() => setLocale(other))}
      className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-medium hover:bg-green-tint"
    >
      <Languages aria-hidden className="size-5 text-muted" />
      {other === 'bn' ? 'বাংলা' : 'English'}
    </button>
  );
}
