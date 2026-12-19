'use client';

import { Trash2, Undo2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { Field, PasswordField } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { useSubmit } from '@/lib/use-submit';

export function DeleteFirm({ name }: { name: string }) {
  const t = useTranslations('settings');
  const ta = useTranslations('auth');
  const tf = useTranslations('fields');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" icon={Trash2} className="text-red" onClick={() => setOpen(true)}>
        {t('delete')}
      </Button>
      {open && (
        <FormDialog
          title={t('delete')}
          submitLabel={t('deleteConfirm')}
          danger
          save={(form) => apiSend('POST', '/firm/deletion', { firmName: text(form, 'firmName'), password: text(form, 'password') })}
          onClose={() => setOpen(false)}
        >
          {(invalid) => (
            <>
              <p>{t('deleteQuestion')}</p>
              <Field name="firmName" autoComplete="off" required label={t('deleteName', { name })} error={invalid('firmName') && tf('firmName')} />
              <PasswordField name="password" autoComplete="current-password" required label={ta('password')} error={invalid('password') && tf('password')} />
            </>
          )}
        </FormDialog>
      )}
    </>
  );
}

export function KeepFirm() {
  const t = useTranslations('settings');
  const router = useRouter();
  const { submit, pending, message } = useSubmit();

  async function keep() {
    if (await submit(() => apiSend('DELETE', '/firm/deletion'))) router.refresh();
  }

  return (
    <>
      {message && <Notice tone="danger">{message}</Notice>}
      <Button variant="secondary" icon={Undo2} pending={pending} onClick={() => void keep()}>
        {t('deleteCancel')}
      </Button>
    </>
  );
}
