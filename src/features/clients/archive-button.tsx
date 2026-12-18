'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import type { Client } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

export function ArchiveButton({ client }: { client: Client }) {
  const t = useTranslations('clients');
  const tc = useTranslations('common');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { submit, pending, message } = useSubmit();

  async function change(action: 'archive' | 'restore') {
    if (!(await submit(() => apiSend('POST', `/clients/${client.id}/${action}`)))) return;
    router.refresh();
    setOpen(false);
  }

  if (client.archivedAt) {
    return (
      <>
        {message && <Notice tone="danger">{message}</Notice>}
        <Button variant="secondary" pending={pending} onClick={() => void change('restore')}>
          {t('restore')}
        </Button>
      </>
    );
  }
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {t('archive')}
      </Button>
      {open && (
        <Dialog title={t('archive')} onClose={() => setOpen(false)}>
          <div className="grid gap-4">
            {message && <Notice tone="danger">{message}</Notice>}
            <p>{t('archiveText', { name: client.name })}</p>
            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {tc('cancel')}
              </Button>
              <Button pending={pending} onClick={() => void change('archive')}>
                {t('archive')}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
