'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Field } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { useSubmit } from '@/lib/use-submit';

export function SuspendButton({ firmId, name, suspended }: { firmId: string; name: string; suspended: boolean }) {
  const t = useTranslations('admin');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { submit, pending, message, invalid } = useSubmit();
  const action = suspended ? t('activate') : t('suspend');

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = { status: suspended ? 'ACTIVE' : 'SUSPENDED', reason: text(new FormData(event.currentTarget), 'reason') };
    if (!(await submit(() => apiSend('PATCH', `/admin/firms/${firmId}`, body)))) return;
    router.refresh();
    setOpen(false);
  }

  return (
    <>
      <Button variant="secondary" className={suspended ? '' : 'text-red'} onClick={() => setOpen(true)}>
        {action}
      </Button>
      {open && (
        <Dialog title={action} onClose={() => setOpen(false)}>
          <form onSubmit={onSubmit} noValidate className="grid gap-4">
            <p>{suspended ? t('activateText', { firm: name }) : t('suspendText', { firm: name })}</p>
            {message && <Notice tone="danger">{message}</Notice>}
            <Field name="reason" maxLength={200} required label={t('suspendReason')} error={invalid('reason') && t('noteError')} />
            <Button type="submit" variant={suspended ? 'primary' : 'danger'} pending={pending}>
              {action}
            </Button>
          </form>
        </Dialog>
      )}
    </>
  );
}
