'use client';

import { Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { Field, SuggestField, TextArea } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { PersonField } from '@/features/team/person-field';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { SUGGESTIONS } from '@/lib/suggestions';
import type { Appointment, Person } from '@/lib/types';

interface NewAppointment {
  team: Person[];
  /** The signed-in person, who attends unless another is chosen. */
  myId?: string;
  day?: string;
  clientId?: string;
  caseId?: string;
}

function AppointmentDialog({ appointment, team, myId, day, clientId, caseId, onClose }: NewAppointment & { appointment?: Appointment; onClose: () => void }) {
  const t = useTranslations('appointments');
  const tc = useTranslations('common');
  const suggest = SUGGESTIONS[useLocale()];
  const optional = (label: string) => tc('optional', { label });

  function save(form: FormData) {
    const body = {
      title: text(form, 'title'),
      date: text(form, 'date'),
      startTime: text(form, 'startTime'),
      endTime: text(form, 'endTime') || null,
      memberId: text(form, 'memberId') || null,
      place: text(form, 'place'),
      note: text(form, 'note'),
      clientId: appointment?.client?.id ?? clientId ?? null,
      caseId: appointment?.case?.id ?? caseId ?? null,
    };
    return appointment ? apiSend('PUT', `/appointments/${appointment.id}`, body) : apiSend('POST', '/appointments', body);
  }

  return (
    <FormDialog
      title={appointment ? t('editTitle') : t('add')}
      onClose={onClose}
      save={save}
      remove={
        appointment && {
          label: t('cancel'),
          question: t('cancelText'),
          run: () => apiSend('POST', `/appointments/${appointment.id}/cancel`),
        }
      }
    >
      {(invalid) => (
        <>
          <SuggestField name="title" options={suggest.appointment} maxLength={200} required defaultValue={appointment?.title} label={t('what')} error={invalid('title') && t('badTitle')} />
          <DateField name="date" required label={t('date')} defaultValue={appointment?.date ?? day} error={invalid('date') && t('badDate')} />
          <div className="grid grid-cols-2 items-start gap-3">
            <Field name="startTime" type="time" required defaultValue={appointment?.startTime} label={t('startTime')} error={invalid('startTime') && t('badStart')} />
            <Field name="endTime" type="time" defaultValue={appointment?.endTime ?? ''} label={t('endTime')} error={invalid('endTime') && t('badEnd')} />
          </div>
          <PersonField name="memberId" label={t('who')} team={team} current={appointment?.member} defaultValue={appointment ? undefined : myId} />
          <Field name="place" maxLength={200} autoComplete="off" defaultValue={appointment?.place ?? ''} label={optional(t('place'))} hint={t('placeHint')} />
          <TextArea name="note" rows={3} maxLength={2000} defaultValue={appointment?.note ?? ''} label={optional(t('note'))} />
        </>
      )}
    </FormDialog>
  );
}

export function AddAppointmentButton({ variant, ...props }: NewAppointment & { variant?: 'primary' | 'secondary' }) {
  const t = useTranslations('appointments');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={Plus} variant={variant} onClick={() => setOpen(true)}>
        {t('add')}
      </Button>
      {open && <AppointmentDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

export function EditAppointmentButton({ appointment, team }: { appointment: Appointment; team: Person[] }) {
  const t = useTranslations('appointments');
  const tc = useTranslations('common');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" className="justify-self-start px-3" aria-label={t('editLabel', { title: appointment.title })} onClick={() => setOpen(true)}>
        {tc('edit')}
      </Button>
      {open && <AppointmentDialog appointment={appointment} team={team} onClose={() => setOpen(false)} />}
    </>
  );
}
