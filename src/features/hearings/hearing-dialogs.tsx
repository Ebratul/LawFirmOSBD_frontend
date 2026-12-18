'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { SuggestField, TextArea } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { SUGGESTIONS } from '@/lib/suggestions';
import type { Hearing } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';
import { DateField } from './date-field';

interface FormProps {
  title: string;
  onClose: () => void;
  save: (form: FormData) => Promise<unknown>;
  children: (invalid: (field: string) => boolean) => ReactNode;
}

function FormDialog({ title, onClose, save, children }: FormProps) {
  const tc = useTranslations('common');
  const router = useRouter();
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!(await submit(() => save(form)))) return;
    router.refresh();
    onClose();
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {message && <Notice tone="danger">{message}</Notice>}
        {children(invalid)}
        <Button type="submit" pending={pending}>
          {tc('save')}
        </Button>
      </form>
    </Dialog>
  );
}

function PurposeField({ name = 'purpose', defaultValue, error }: { name?: string; defaultValue?: string; error: boolean }) {
  const t = useTranslations('hearings');
  const locale = useLocale();
  return (
    <SuggestField name={name} options={SUGGESTIONS[locale].purpose} maxLength={150} required defaultValue={defaultValue} label={t('purpose')} hint={t('purposeHint')} error={error && t('badPurpose')} />
  );
}

const dateAndPurpose = (form: FormData) => ({ date: text(form, 'date'), purpose: text(form, 'purpose') });

/** Sets the next date of a case, or moves one that has no result yet. */
function DateDialog({ caseId, hearing, onClose }: { caseId: string; hearing?: Hearing; onClose: () => void }) {
  const t = useTranslations('hearings');
  return (
    <FormDialog
      title={hearing ? t('move') : t('setDate')}
      onClose={onClose}
      save={(form) =>
        hearing
          ? apiSend('PATCH', `/hearings/${hearing.id}`, dateAndPurpose(form))
          : apiSend('POST', `/cases/${caseId}/hearings`, dateAndPurpose(form))
      }
    >
      {(invalid) => (
        <>
          <DateField name="date" label={t('date')} defaultValue={hearing?.date} error={invalid('date') && t('badDate')} />
          <PurposeField defaultValue={hearing?.purpose} error={invalid('purpose')} />
        </>
      )}
    </FormDialog>
  );
}

/** What happened, and the next date, in one form: the lawyer knows both when leaving the court. */
function ResultDialog({ hearing, onClose }: { hearing: Hearing; onClose: () => void }) {
  const t = useTranslations('hearings');
  const tc = useTranslations('common');
  const [status, setStatus] = useState<'HELD' | 'ADJOURNED'>('HELD');
  const [noNext, setNoNext] = useState(false);
  return (
    <FormDialog
      title={t('writeResult')}
      onClose={onClose}
      save={(form) =>
        apiSend('POST', `/hearings/${hearing.id}/result`, {
          status,
          result: text(form, 'result'),
          next: noNext ? null : dateAndPurpose(form),
        })
      }
    >
      {(invalid) => (
        <>
          <fieldset>
            <legend className="mb-1 font-medium">{t('whatHappened')}</legend>
            <div className="grid grid-cols-2 gap-3">
              {(['HELD', 'ADJOURNED'] as const).map((value) => (
                <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-field px-3 has-checked:border-green has-checked:bg-green-tint has-focus-visible:outline-3 has-focus-visible:outline-gold">
                  <input type="radio" name="status" value={value} checked={status === value} onChange={() => setStatus(value)} className="size-4 accent-green" />
                  {t(value)}
                </label>
              ))}
            </div>
          </fieldset>
          <TextArea name="result" rows={3} maxLength={5000} label={tc('optional', { label: t('result') })} />
          <div className="grid gap-4 border-t border-line pt-4">
            <h3 className="text-lg font-semibold">{t('nextTitle')}</h3>
            {!noNext && (
              <>
                <DateField name="date" label={t('date')} error={invalid('next.date') && t('badNext')} />
                {/* An adjourned hearing usually keeps its purpose, so it is filled in again. */}
                <PurposeField key={status} defaultValue={status === 'ADJOURNED' ? hearing.purpose : ''} error={invalid('next.purpose')} />
              </>
            )}
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={noNext} onChange={(event) => setNoNext(event.target.checked)} className="size-5 accent-green" />
              {t('noNext')}
            </label>
          </div>
        </>
      )}
    </FormDialog>
  );
}

/** Corrects the text of a date that already has a result. */
function CorrectDialog({ hearing, onClose }: { hearing: Hearing; onClose: () => void }) {
  const t = useTranslations('hearings');
  const tc = useTranslations('common');
  return (
    <FormDialog title={t('correct')} onClose={onClose} save={(form) => apiSend('PATCH', `/hearings/${hearing.id}`, { purpose: text(form, 'purpose'), result: text(form, 'result') })}>
      {(invalid) => (
        <>
          <PurposeField defaultValue={hearing.purpose} error={invalid('purpose')} />
          <TextArea name="result" maxLength={5000} defaultValue={hearing.result ?? ''} label={tc('optional', { label: t('result') })} />
        </>
      )}
    </FormDialog>
  );
}

export function SetDateButton({ caseId }: { caseId: string }) {
  const t = useTranslations('hearings');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('setDate')}</Button>
      {open && <DateDialog caseId={caseId} onClose={() => setOpen(false)} />}
    </>
  );
}

interface HearingActionsProps {
  hearing: Hearing;
  caseId: string;
  today: string;
  /** Tells a screen reader which row a button belongs to. */
  title: string;
}

/** Offers only what can be done now: write the result once the day has come, move the date before that. */
export function HearingActions({ hearing, caseId, today, title }: HearingActionsProps) {
  const t = useTranslations('hearings');
  const [open, setOpen] = useState<'result' | 'move' | 'correct'>();
  const close = () => setOpen(undefined);
  if (hearing.status === 'CANCELLED') return null;
  return (
    <div className="flex flex-wrap gap-2">
      {hearing.status === 'SCHEDULED' ? (
        <>
          {hearing.date <= today && (
            <Button className="px-4" aria-label={t('writeResultFor', { title })} onClick={() => setOpen('result')}>
              {t('writeResult')}
            </Button>
          )}
          <Button variant="secondary" className="px-3" onClick={() => setOpen('move')}>
            {t('move')}
          </Button>
        </>
      ) : (
        <Button variant="secondary" className="px-3" aria-label={t('correctLabel', { date: title })} onClick={() => setOpen('correct')}>
          {t('correct')}
        </Button>
      )}
      {open === 'result' && <ResultDialog hearing={hearing} onClose={close} />}
      {open === 'move' && <DateDialog caseId={caseId} hearing={hearing} onClose={close} />}
      {open === 'correct' && <CorrectDialog hearing={hearing} onClose={close} />}
    </div>
  );
}
