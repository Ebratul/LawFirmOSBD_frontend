'use client';

import { useTranslations } from 'next-intl';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Field, PasswordField } from '@/components/field';
import { Notice } from '@/components/status';
import { linkClass } from '@/features/auth/auth-heading';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { reloadTo } from '@/lib/navigation';
import { useSubmit } from '@/lib/use-submit';

/** Password first, then a code by SMS. The API checks both again in the second step. */
export function AdminLoginForm() {
  const t = useTranslations('admin');
  const ta = useTranslations('auth');
  const tf = useTranslations('fields');
  const [login, setLogin] = useState<{ phone: string; password: string }>();
  const { submit, pending, message, invalid } = useSubmit();

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit(async () => {
      if (login) {
        await apiSend('POST', '/admin/auth/login', { ...login, code: text(form, 'code') });
        reloadTo('/admin');
      } else {
        const input = { phone: text(form, 'phone'), password: text(form, 'password') };
        await apiSend('POST', '/admin/auth/code', input);
        setLogin(input);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {message && <Notice tone="danger">{message}</Notice>}
      {login ? (
        <>
          <p role="status">{t('codeText')}</p>
          <Field key="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus required label={ta('code')} error={invalid('code') && tf('code')} className="tracking-[0.3em]" />
          <Button type="submit" pending={pending}>
            {ta('loginButton')}
          </Button>
          <button type="button" onClick={() => setLogin(undefined)} className={`${linkClass} justify-self-start`}>
            {t('back')}
          </button>
        </>
      ) : (
        <>
          <Field key="phone" name="phone" type="tel" autoComplete="username" required label={ta('phone')} error={invalid('phone') && tf('phone')} />
          <PasswordField name="password" autoComplete="current-password" required label={ta('password')} />
          <Button type="submit" pending={pending}>
            {t('continue')}
          </Button>
        </>
      )}
    </form>
  );
}
