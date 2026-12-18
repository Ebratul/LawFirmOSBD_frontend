'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Field, SelectField, TextArea } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { CASE_OUTCOMES } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

export function CloseCaseButton({ caseId, today }: { caseId: string; today: string }) {
  const t = useTranslations('cases');
  const tc = useTranslations('common');
  const to = useTranslations('outcomes');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = { outcome: text(form, 'outcome'), closedOn: text(form, 'closedOn'), closingNote: text(form, 'closingNote') };
    if (!(await submit(() => apiSend('POST', `/cases/${caseId}/close`, body)))) return;
    router.refresh();
    setOpen(false);
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {t('close')}
      </Button>
      {open && (
        <Dialog title={t('close')} onClose={() => setOpen(false)}>
          <form onSubmit={onSubmit} noValidate className="grid gap-4">
            <p className="text-muted">{t('closeText')}</p>
            {message && <Notice tone="danger">{message}</Notice>}
            <SelectField name="outcome" label={t('outcome')}>
              {CASE_OUTCOMES.map((outcome) => (
                <option key={outcome} value={outcome}>
                  {to(outcome)}
                </option>
              ))}
            </SelectField>
            <Field name="closedOn" type="date" max={today} defaultValue={today} required label={t('closedOn')} error={invalid('closedOn') && t('badPast')} />
            <TextArea name="closingNote" rows={3} maxLength={2000} label={tc('optional', { label: t('closingNote') })} />
            <Button type="submit" pending={pending}>
              {t('close')}
            </Button>
          </form>
        </Dialog>
      )}
    </>
  );
}

export function ReopenCaseButton({ caseId }: { caseId: string }) {
  const t = useTranslations('cases');
  const router = useRouter();
  const { submit, pending, message } = useSubmit();
  return (
    <>
      {message && <Notice tone="danger">{message}</Notice>}
      <Button
        variant="secondary"
        pending={pending}
        onClick={() => void submit(async () => { await apiSend('POST', `/cases/${caseId}/reopen`); router.refresh(); })}
      >
        {t('reopen')}
      </Button>
    </>
  );
}
