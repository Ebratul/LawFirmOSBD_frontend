'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';
import { buttonClass } from '@/components/button';
import { PasswordField } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { OtpFlow } from './otp-flow';

export function ResetForm() {
  const t = useTranslations('auth');
  const tf = useTranslations('fields');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="grid gap-4">
        <Notice tone="success">{t('resetDone')}</Notice>
        <Link href="/login" className={buttonClass()}>
          {t('loginButton')}
        </Link>
      </div>
    );
  }
  return (
    <OtpFlow
      otpPath="/auth/password/otp"
      sentMessage={(phone) => t('resetSent', { phone })}
      submitLabel={t('resetButton')}
      onComplete={async (phone, form) => {
        await apiSend('POST', '/auth/password/reset', { phone, code: text(form, 'code'), password: text(form, 'password') });
        setDone(true);
      }}
      fields={(invalid) => (
        <PasswordField name="password" autoComplete="new-password" required label={t('newPassword')} hint={t('passwordHint')} error={invalid('password') && tf('password')} />
      )}
    />
  );
}
