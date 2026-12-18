'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Field, SelectField } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import type { Plan } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

interface EditorProps {
  firmId: string;
  plans: Plan[];
  currentPlanId: string | undefined;
  suggestedEnd: string;
  today: string;
}

function EditorDialog({ firmId, plans, currentPlanId, suggestedEnd, today, onClose }: EditorProps & { onClose: () => void }) {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const router = useRouter();
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = { planId: text(form, 'planId'), periodEnd: text(form, 'periodEnd'), note: text(form, 'note') };
    if (!(await submit(() => apiSend('PUT', `/admin/firms/${firmId}/subscription`, body)))) return;
    router.refresh();
    onClose();
  }

  return (
    <Dialog title={t('changePlan')} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {message && <Notice tone="danger">{message}</Notice>}
        <SelectField name="planId" defaultValue={currentPlanId} label={t('plan')}>
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </SelectField>
        <Field name="periodEnd" type="date" min={today} defaultValue={suggestedEnd} required label={t('periodEnd')} hint={t('periodEndHint')} error={invalid('periodEnd') && t('periodEndError')} />
        <Field name="note" maxLength={200} required label={t('note')} hint={t('noteHint')} error={invalid('note') && t('noteError')} />
        <Button type="submit" pending={pending}>
          {tc('save')}
        </Button>
      </form>
    </Dialog>
  );
}

export function SubscriptionEditor(props: EditorProps) {
  const t = useTranslations('admin');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('changePlan')}</Button>
      {open && <EditorDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}
