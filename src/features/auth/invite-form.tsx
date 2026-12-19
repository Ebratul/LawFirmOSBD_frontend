'use client';

import { useTranslations } from 'next-intl';
import type { SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Field, PasswordField } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { reloadTo } from '@/lib/navigation';
import { useSubmit } from '@/lib/use-submit';
import { AcceptTerms } from './accept-terms';

export function InviteForm({ token, hasAccount }: { token: string; hasAccount: boolean }) {
  const t = useTranslations('auth');
  const tf = useTranslations('fields');
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submit(async () => {
      await apiSend('POST', '/invitations/accept', {
        token,
        password: text(form, 'password'),
        ...(!hasAccount && { name: text(form, 'name') }),
      });
      reloadTo('/dashboard');
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {message && <Notice tone="danger">{message}</Notice>}
      {hasAccount ? (
        <>
          <p>{t('inviteExisting')}</p>
          <PasswordField name="password" autoComplete="current-password" required label={t('password')} />
        </>
      ) : (
        <>
          <Field name="name" autoComplete="name" required label={t('name')} error={invalid('name') && tf('name')} />
          <PasswordField name="password" autoComplete="new-password" required label={t('password')} hint={t('passwordHint')} error={invalid('password') && tf('password')} />
          <AcceptTerms />
        </>
      )}
      <Button type="submit" pending={pending}>
        {t('inviteButton')}
      </Button>
    </form>
  );
}
