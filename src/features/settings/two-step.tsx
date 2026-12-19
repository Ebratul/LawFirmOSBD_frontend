'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { PasswordField } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { StatusPill } from '@/components/status';
import { Switch } from '@/components/switch';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import type { Me } from '@/lib/types';

/** An owner always has it. Others choose, with their password. */
export function TwoStep({ enabled, required }: Me['twoStep']) {
  const t = useTranslations('settings');
  const ta = useTranslations('auth');
  const tc = useTranslations('common');
  const tf = useTranslations('fields');
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-semibold">{t('twoStep')}</p>
        <p className="text-sm text-muted">{required ? t('twoStepOwner') : t('twoStepText')}</p>
      </div>
      {required ? <StatusPill tone="success">{tc('on')}</StatusPill> : <Switch label={t('twoStep')} checked={enabled} onChange={() => setOpen(true)} />}
      {open && (
        <FormDialog
          title={enabled ? t('twoStepOff') : t('twoStepOn')}
          submitLabel={tc('confirm')}
          save={(form) => apiSend('PUT', '/auth/two-step', { enabled: !enabled, password: text(form, 'password') })}
          onClose={() => setOpen(false)}
        >
          {(invalid) => <PasswordField name="password" autoComplete="current-password" required label={ta('password')} error={invalid('password') && tf('password')} />}
        </FormDialog>
      )}
    </div>
  );
}
