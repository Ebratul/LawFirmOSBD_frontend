'use client';

import { useTranslations } from 'next-intl';
import { Field, PasswordField } from '@/components/field';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { reloadTo } from '@/lib/navigation';
import { AcceptTerms } from './accept-terms';
import { OtpFlow } from './otp-flow';

export function SignupForm() {
  const t = useTranslations('auth');
  const tf = useTranslations('fields');
  return (
    <OtpFlow
      otpPath="/auth/signup/otp"
      sentMessage={(phone) => t('codeSent', { phone })}
      submitLabel={t('createButton')}
      onComplete={async (phone, form) => {
        await apiSend('POST', '/auth/signup', {
          phone,
          code: text(form, 'code'),
          name: text(form, 'name'),
          firmName: text(form, 'firmName'),
          password: text(form, 'password'),
        });
        reloadTo('/dashboard');
      }}
      fields={(invalid) => (
        <>
          <Field name="name" autoComplete="name" required label={t('name')} error={invalid('name') && tf('name')} />
          <Field name="firmName" autoComplete="organization" required label={t('firmName')} hint={t('firmNameHint')} error={invalid('firmName') && tf('firmName')} />
          <PasswordField name="password" autoComplete="new-password" required label={t('password')} hint={t('passwordHint')} error={invalid('password') && tf('password')} />
          <AcceptTerms />
        </>
      )}
    />
  );
}
