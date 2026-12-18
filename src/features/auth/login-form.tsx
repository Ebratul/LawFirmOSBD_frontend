'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import type { SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Field, PasswordField } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { reloadTo } from '@/lib/navigation';
import { useSubmit } from '@/lib/use-submit';
import { linkClass } from './auth-heading';

export function LoginForm() {
  const t = useTranslations('auth');
  const tf = useTranslations('fields');
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submit(async () => {
      await apiSend('POST', '/auth/login', { phone: text(form, 'phone'), password: text(form, 'password') });
      reloadTo('/dashboard');
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {message && <Notice tone="danger">{message}</Notice>}
      <Field name="phone" type="tel" autoComplete="username" required label={t('phone')} hint={t('phoneHint')} error={invalid('phone') && tf('phone')} />
      <PasswordField name="password" autoComplete="current-password" required label={t('password')} error={invalid('password') && tf('password')} />
      <Button type="submit" pending={pending}>
        {t('loginButton')}
      </Button>
      <Link href="/forgot-password" className={`${linkClass} justify-self-start`}>
        {t('forgot')}
      </Link>
      <p className="border-t border-line pt-4">
        {t('noAccount')}{' '}
        <Link href="/signup" className={linkClass}>
          {t('createAccount')}
        </Link>
      </p>
    </form>
  );
}
