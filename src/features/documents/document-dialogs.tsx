'use client';

import { RotateCcw, Upload } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/button';
import { Field, SelectField } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import { text } from '@/lib/format';
import { DOCUMENT_CATEGORIES, type DocumentRow } from '@/lib/types';
import { sendFile } from '@/lib/upload';
import { useSubmit } from '@/lib/use-submit';

/** The API checks the same two rules again. */
const TYPES = /\.(pdf|jpe?g|png|docx?)$/i;
const MAX_BYTES = 25 * 1024 * 1024;
/** Naming image/jpeg makes an iPhone convert its own photo format. */
const ACCEPT = 'application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png,.doc,.docx';

/** Nothing is chosen at first, so papers do not end up under the first type by accident. */
function CategoryField({ defaultValue = '', error }: { defaultValue?: string; error: boolean }) {
  const t = useTranslations('documents');
  const tc = useTranslations('common');
  const tk = useTranslations('documentCategories');
  return (
    <SelectField name="category" required defaultValue={defaultValue} label={t('category')} error={error && t('badCategory')}>
      <option value="" disabled>
        {tc('choose')}
      </option>
      {DOCUMENT_CATEGORIES.map((category) => (
        <option key={category} value={category}>
          {tk(category)}
        </option>
      ))}
    </SelectField>
  );
}

function chosenFile(form: FormData): File {
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) throw new ApiError(0, 'FILE_REQUIRED', ['file']);
  if (!TYPES.test(file.name)) throw new ApiError(0, 'FILE_TYPE', ['file']);
  if (file.size > MAX_BYTES) throw new ApiError(0, 'FILE_TOO_LARGE', ['file']);
  return file;
}

interface Links {
  caseId?: string;
  clientId?: string;
}

function UploadDialog({ caseId, clientId, onClose }: Links & { onClose: () => void }) {
  const t = useTranslations('documents');
  const format = useFormatter();
  const [percent, setPercent] = useState<number>();
  const stop = useRef<AbortController>(null);

  /** Offers the file's own name as the title, unless the reader has typed one. */
  function suggestTitle({ currentTarget: { files, form } }: ChangeEvent<HTMLInputElement>) {
    const title = form?.elements.namedItem('title');
    const name = files?.[0]?.name;
    if (title instanceof HTMLInputElement && name && !title.value.trim()) {
      title.value = name.replace(/\.[^.]*$/, '').replace(/_+/g, ' ').slice(0, 200);
    }
  }

  async function save(form: FormData) {
    const file = chosenFile(form);
    stop.current = new AbortController();
    const { signal } = stop.current;
    try {
      const { id, upload } = await apiSend<{ id: string; upload: Parameters<typeof sendFile>[0] }>('POST', '/documents', {
        title: text(form, 'title'),
        category: text(form, 'category'),
        fileName: file.name,
        size: file.size,
        caseId: caseId ?? null,
        clientId: clientId ?? null,
      });
      setPercent(0);
      await sendFile(upload, file, setPercent, signal);
      await apiSend('POST', `/documents/${id}/finish`);
    } finally {
      setPercent(undefined);
    }
  }

  return (
    <FormDialog
      title={t('add')}
      submitLabel={t('send')}
      save={save}
      onClose={() => {
        stop.current?.abort();
        onClose();
      }}
    >
      {(invalid) => (
        <>
          <Field name="file" type="file" accept={ACCEPT} required onChange={suggestTitle} label={t('file')} hint={t('fileHint')} error={invalid('file') && t('badFile')} className="cursor-pointer pl-1.5 file:mt-1.5 file:mr-3 file:h-7.5 file:cursor-pointer file:rounded-control file:bg-green-tint file:px-3 file:font-medium file:text-green" />
          <Field name="title" maxLength={200} autoComplete="off" required label={t('name')} error={invalid('title') && t('badTitle')} />
          <CategoryField error={invalid('category')} />
          {percent !== undefined && (
            <div className="grid gap-1">
              <progress max={100} value={percent} aria-label={t('sending')} className="h-2 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-green [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-green" />
              <p className="text-sm text-muted">{t('sent', { percent: format.number(percent) })}</p>
            </div>
          )}
        </>
      )}
    </FormDialog>
  );
}

export function UploadButton({ variant, ...links }: Links & { variant?: 'primary' | 'secondary' }) {
  const t = useTranslations('documents');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={Upload} variant={variant} onClick={() => setOpen(true)}>
        {t('add')}
      </Button>
      {open && <UploadDialog {...links} onClose={() => setOpen(false)} />}
    </>
  );
}

function EditDialog({ document, onClose }: { document: DocumentRow; onClose: () => void }) {
  const t = useTranslations('documents');
  return (
    <FormDialog
      title={t('editTitle')}
      onClose={onClose}
      save={(form) =>
        apiSend('PUT', `/documents/${document.id}`, {
          title: text(form, 'title'),
          category: text(form, 'category'),
          caseId: document.case?.id ?? null,
          clientId: document.client?.id ?? null,
        })
      }
      remove={{ label: t('archive'), question: t('archiveText'), run: () => apiSend('POST', `/documents/${document.id}/archive`) }}
    >
      {(invalid) => (
        <>
          <Field name="title" maxLength={200} autoComplete="off" required defaultValue={document.title} label={t('name')} error={invalid('title') && t('badTitle')} />
          <CategoryField defaultValue={document.category} error={invalid('category')} />
        </>
      )}
    </FormDialog>
  );
}

export function DocumentActions({ document }: { document: DocumentRow }) {
  const t = useTranslations('documents');
  const tc = useTranslations('common');
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const { submit, pending, message } = useSubmit();

  const restore = () =>
    submit(async () => {
      await apiSend('POST', `/documents/${document.id}/restore`);
      router.refresh();
    });

  return (
    <>
      {document.archivedAt ? (
        <Button variant="secondary" icon={RotateCcw} className="px-3" pending={pending} aria-label={t('restoreLabel', { title: document.title })} onClick={() => void restore()}>
          {t('restore')}
        </Button>
      ) : (
        <Button variant="secondary" className="px-3" aria-label={t('editLabel', { title: document.title })} onClick={() => setEditing(true)}>
          {tc('edit')}
        </Button>
      )}
      {message && <Notice tone="danger">{message}</Notice>}
      {editing && <EditDialog document={document} onClose={() => setEditing(false)} />}
    </>
  );
}
