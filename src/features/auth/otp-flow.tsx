'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState, type ReactNode, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { useSubmit } from '@/lib/use-submit';
import { linkClass } from './auth-heading';

const RESEND_SECONDS = 60;

interface OtpFlowProps {
  otpPath: string;
  sentMessage: (phone: string) => string;
  submitLabel: string;
  onComplete: (phone: string, form: FormData) => Promise<void>;
  /** Fields below the code. */
  fields: (invalid: (field: string) => boolean) => ReactNode;
}

/** Phone number first, then the code together with the remaining fields. */
export function OtpFlow({ otpPath, sentMessage, submitLabel, onComplete, fields }: OtpFlowProps) {
  const t = useTranslations('auth');
  const tf = useTranslations('fields');
  const [phone, setPhone] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [wait, setWait] = useState(0);
  const { submit, pending, message, invalid } = useSubmit();

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const sendCode = (to: string) =>
    submit(async () => {
      await apiSend('POST', otpPath, { phone: to });
      setCodeSent(true);
      setWait(RESEND_SECONDS);
    });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void (codeSent ? submit(() => onComplete(phone, form)) : sendCode(text(form, 'phone')));
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {message && <Notice tone="danger">{message}</Notice>}
      {!codeSent ? (
        <Field key="phone" name="phone" type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} label={t('phone')} hint={t('phoneHint')} error={invalid('phone') && tf('phone')} />
      ) : (
        <>
          <div>
            <p role="status">{sentMessage(phone)}</p>
            <button type="button" onClick={() => setCodeSent(false)} className={linkClass}>
              {t('changePhone')}
            </button>
          </div>
          <Field key="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus required label={t('code')} error={invalid('code') && tf('code')} className="tracking-[0.3em]" />
          {fields(invalid)}
        </>
      )}
      <Button type="submit" pending={pending}>
        {codeSent ? submitLabel : t('sendCode')}
      </Button>
      {codeSent &&
        (wait > 0 ? (
          <p className="text-sm text-muted">{t('resendIn', { seconds: wait })}</p>
        ) : (
          <button type="button" disabled={pending} onClick={() => void sendCode(phone)} className={`${linkClass} justify-self-start`}>
            {t('resend')}
          </button>
        ))}
    </form>
  );
}
