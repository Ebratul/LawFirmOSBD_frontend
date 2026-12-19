'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Field, PasswordField } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { reloadTo } from '@/lib/navigation';
import { useSubmit } from '@/lib/use-submit';
import { linkClass } from './auth-heading';
import { CodeField, ResendCode } from './code-step';

/** Phone and password. On a new device the API may ask for a code as well, and has then already sent it. */
export function LoginForm() {
  const t = useTranslations('auth');
  const tf = useTranslations('fields');
  const [login, setLogin] = useState<{ phone: string; password: string }>();
  const { submit, pending, message, invalid } = useSubmit();

  const send = (input: { phone: string; password: string; code?: string }) =>
    submit(async () => {
      const { signedIn } = await apiSend<{ signedIn: boolean }>('POST', '/auth/login', input);
      if (signedIn) reloadTo('/dashboard');
      else setLogin(input);
    });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void send(login ? { ...login, code: text(form, 'code') } : { phone: text(form, 'phone'), password: text(form, 'password') });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {message && <Notice tone="danger">{message}</Notice>}
      {login ? (
        <>
          <p role="status">{t('loginCodeSent', { phone: login.phone })}</p>
          <CodeField invalid={invalid('code')} />
          <Button type="submit" pending={pending}>
            {t('loginButton')}
          </Button>
          <ResendCode pending={pending} send={() => send(login)} />
          <button type="button" onClick={() => setLogin(undefined)} className={`${linkClass} justify-self-start`}>
            {t('backToLogin')}
          </button>
        </>
      ) : (
        <>
          <Field key="phone" name="phone" type="tel" autoComplete="username" required label={t('phone')} hint={t('phoneHint')} error={invalid('phone') && tf('phone')} />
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
        </>
      )}
    </form>
  );
}
