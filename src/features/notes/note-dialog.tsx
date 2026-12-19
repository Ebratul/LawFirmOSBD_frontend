'use client';

import { NotebookPen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { SelectField, TextArea } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { apiSend } from '@/lib/api-client';
import { dhakaDay, text } from '@/lib/format';
import { NOTE_KINDS, type ContactNote } from '@/lib/types';

type NoteLink = { caseId: string } | { clientId: string };
type NoteDialogProps = { onClose: () => void } & ({ note: ContactNote; link?: never } | { link: NoteLink; note?: never });

const removeNote = (id: string) => apiSend('POST', `/notes/${id}/remove`);

function NoteDialog({ note, link, onClose }: NoteDialogProps) {
  const t = useTranslations('notes');
  return (
    <FormDialog
      title={note ? t('editTitle') : t('add')}
      onClose={onClose}
      save={(form) => {
        const body = { kind: text(form, 'kind'), happenedOn: text(form, 'happenedOn'), text: text(form, 'text') };
        return note ? apiSend('PUT', `/notes/${note.id}`, body) : apiSend('POST', '/notes', { ...body, ...link });
      }}
      remove={note && { label: t('remove'), question: t('removeText'), run: () => removeNote(note.id) }}
    >
      {(invalid) => (
        <>
          <SelectField name="kind" defaultValue={note?.kind ?? 'CALL'} label={t('kind')}>
            {NOTE_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {t(kind)}
              </option>
            ))}
          </SelectField>
          <DateField name="happenedOn" required defaultValue={note?.happenedOn ?? dhakaDay(new Date())} label={t('happenedOn')} error={invalid('happenedOn') && t('badDate')} />
          <TextArea name="text" required rows={6} maxLength={5000} defaultValue={note?.text} label={t('text')} hint={t('textHint')} error={invalid('text') && t('badText')} />
        </>
      )}
    </FormDialog>
  );
}

export function AddNoteButton({ link }: { link: NoteLink }) {
  const t = useTranslations('notes');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" icon={NotebookPen} onClick={() => setOpen(true)}>
        {t('add')}
      </Button>
      {open && <NoteDialog link={link} onClose={() => setOpen(false)} />}
    </>
  );
}

/** The writer can change a note or remove it. The head of chamber can only remove it. */
export function NoteActions({ note, isWriter }: { note: ContactNote; isWriter: boolean }) {
  const t = useTranslations('notes');
  const tc = useTranslations('common');
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {isWriter ? tc('edit') : t('remove')}
      </Button>
      {open && isWriter && <NoteDialog note={note} onClose={close} />}
      {open && !isWriter && (
        <FormDialog title={t('remove')} submitLabel={t('remove')} save={() => removeNote(note.id)} onClose={close}>
          {() => <p>{t('removeText')}</p>}
        </FormDialog>
      )}
    </>
  );
}
