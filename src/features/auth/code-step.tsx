'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Field } from '@/components/field';
import { linkClass } from './auth-heading';

const RESEND_SECONDS = 60;

/** The six digits from the SMS. Phones offer to fill them in. */
export function CodeField({ invalid }: { invalid: boolean }) {
  const t = useTranslations('auth');
  const tf = useTranslations('fields');
  return <Field key="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus required label={t('code')} error={invalid && tf('code')} className="tracking-[0.3em]" />;
}

interface ResendCodeProps {
  pending: boolean;
  /** Resolves to false when no code was sent. */
  send: () => Promise<boolean>;
}

/** Show it right after a code was sent: it waits a minute before it offers another one. */
export function ResendCode({ pending, send }: ResendCodeProps) {
  const t = useTranslations('auth');
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  if (wait > 0) return <p className="text-sm text-muted">{t('resendIn', { seconds: wait })}</p>;
  return (
    <button type="button" disabled={pending} onClick={() => void send().then((sent) => sent && setWait(RESEND_SECONDS))} className={`${linkClass} justify-self-start`}>
      {t('resend')}
    </button>
  );
}
