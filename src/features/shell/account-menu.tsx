'use client';

import { Check, ChevronDown, LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { reloadTo } from '@/lib/navigation';
import type { Me } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

const itemClass = 'flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left font-medium hover:bg-green-tint disabled:opacity-60';

export function AccountMenu({ me }: { me: Me }) {
  const t = useTranslations('nav');
  const tr = useTranslations('roles');
  const { submit, pending, message } = useSubmit();

  const logout = () =>
    submit(async () => {
      await apiSend('POST', '/auth/logout');
      reloadTo('/login');
    });
  const switchFirm = (firmId: string) =>
    submit(async () => {
      await apiSend('POST', '/auth/switch-firm', { firmId });
      reloadTo('/dashboard');
    });

  return (
    <>
      <button type="button" popoverTarget="account-menu" aria-label={`${t('account')}: ${me.user.name}`} className="flex min-h-11 items-center gap-2 rounded-control px-2 font-medium [anchor-name:--account] hover:bg-green-tint">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-green-tint text-sm font-semibold text-green">
          {[...new Intl.Segmenter('bn').segment(me.user.name)][0]?.segment}
        </span>
        <span className="hidden max-w-40 truncate sm:block">{me.user.name}</span>
        <ChevronDown aria-hidden className="size-4 text-muted" />
      </button>
      <div id="account-menu" popover="auto" className="fixed top-16 right-4 left-auto m-0 w-72 rounded-card border border-line bg-white p-2 text-ink">
        <div className="border-b border-line px-3 pt-1 pb-3">
          <p className="truncate font-semibold">{me.user.name}</p>
          <p className="text-sm text-muted">{tr(me.role)}</p>
        </div>
        {me.firms.length > 1 && (
          <div className="border-b border-line py-2">
            <p className="px-3 pb-1 text-[13px] font-medium text-muted">{t('switchFirm')}</p>
            {me.firms.map((firm) => {
              const current = firm.id === me.firm.id;
              return (
                <button key={firm.id} type="button" disabled={pending} aria-current={current || undefined} onClick={() => void (!current && switchFirm(firm.id))} className={itemClass}>
                  <Check aria-hidden className={`size-5 shrink-0 text-green ${current ? '' : 'invisible'}`} />
                  <span className="truncate">{firm.name}</span>
                </button>
              );
            })}
          </div>
        )}
        <div className="pt-2">
          <button type="button" disabled={pending} onClick={() => void logout()} className={itemClass}>
            <LogOut aria-hidden className="size-5 shrink-0 text-muted" />
            {t('logout')}
          </button>
          {message && <Notice tone="danger">{message}</Notice>}
        </div>
      </div>
    </>
  );
}
