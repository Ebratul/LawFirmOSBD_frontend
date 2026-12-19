'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { useSubmit } from '@/lib/use-submit';

interface NameFormProps {
  path: '/users/me' | '/firm';
  label: string;
  value: string;
  autoComplete: string;
}

export function NameForm({ path, label, value, autoComplete }: NameFormProps) {
  const t = useTranslations('common');
  const tf = useTranslations('fields');
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = text(new FormData(event.currentTarget), 'name');
    setSaved(false);
    if (!(await submit(() => apiSend('PATCH', path, { name })))) return;
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {message && <Notice tone="danger">{message}</Notice>}
      {saved && <Notice tone="success">{t('saved')}</Notice>}
      <Field name="name" defaultValue={value} autoComplete={autoComplete} required label={label} error={invalid('name') && tf(path === '/firm' ? 'firmName' : 'name')} onChange={() => setSaved(false)} />
      <Button type="submit" variant="secondary" pending={pending} className="justify-self-start">
        {t('save')}
      </Button>
    </form>
  );
}
