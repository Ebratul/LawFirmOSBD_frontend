import { Search } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card } from '@/components/card';
import { Field } from '@/components/field';
import { AddClientButton } from '@/features/clients/client-dialog';
import { apiGet } from '@/lib/api-server';
import { formatPhone } from '@/lib/format';
import type { ClientRow } from '@/lib/types';

interface ClientPickerProps {
  /** The page that gets the choice, as `?client=<id>`. */
  path: string;
  search: string;
}

/** The first step of adding a case. Works with thousands of clients, because the API searches. */
export async function ClientPicker({ path, search }: ClientPickerProps) {
  const { data } = await apiGet<ClientRow[]>(`/clients?${new URLSearchParams({ ...(search && { search }), limit: '10' })}`);
  const t = await getTranslations('cases');
  const tl = await getTranslations('clients');
  const tc = await getTranslations('common');
  const next = `${path}?client=`;
  return (
    <Card title={t('pickTitle')} action={<AddClientButton nextPath={next} variant="secondary" />}>
      <p className="mb-4 text-muted">{t('pickText')}</p>
      <form className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <Field name="search" type="search" autoFocus defaultValue={search} label={tl('searchLabel')} />
        <input type="hidden" name="pick" value="1" />
        <button type="submit" aria-label={tc('search')} className={`${buttonClass('secondary')} px-3`}>
          <Search aria-hidden className="size-5" />
        </button>
      </form>
      {data.length === 0 && <p className="mt-6 text-muted">{search ? tl('noMatch') : tl('empty')}</p>}
      <ul className="mt-4 divide-y divide-line">
        {data.map((client) => (
          <li key={client.id} className="flex items-center justify-between gap-4 py-3 last:pb-0">
            <div className="min-w-0">
              <p className="font-semibold break-words">{client.name}</p>
              <p className="text-sm text-muted tabular-nums">{client.phone && formatPhone(client.phone)}</p>
            </div>
            <Link href={`${next}${client.id}`} aria-label={t('pickLabel', { name: client.name })} className={buttonClass('secondary')}>
              {t('pick')}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
