'use client';

import { LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { apiSend } from '@/lib/api-client';
import { reloadTo } from '@/lib/navigation';
import { useSubmit } from '@/lib/use-submit';

export function AdminLogout() {
  const t = useTranslations('nav');
  const { submit, pending } = useSubmit();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => void submit(async () => { await apiSend('POST', '/admin/auth/logout'); reloadTo('/admin/login'); })}
      aria-label={t('logout')}
      className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-medium disabled:opacity-60"
    >
      <LogOut aria-hidden className="size-5" />
      <span className="max-sm:hidden">{t('logout')}</span>
    </button>
  );
}
