'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode, type SubmitEvent } from 'react';
import { useSubmit } from '@/lib/use-submit';
import { Button } from './button';
import { Dialog } from './dialog';
import { Notice } from './status';

interface FormDialogProps {
  title: string;
  onClose: () => void;
  submitLabel?: string;
  /** For a change that removes something. */
  danger?: boolean;
  save: (form: FormData) => Promise<unknown>;
  /** A second way out of the form, such as cancelling the appointment. Always asks first. */
  remove?: { label: string; question: string; run: () => Promise<unknown> };
  children: (invalid: (field: string) => boolean) => ReactNode;
}

/** A form in a dialog: saves, refreshes the page behind it and closes. */
export function FormDialog({ title, onClose, submitLabel, danger, save, remove, children }: FormDialogProps) {
  const tc = useTranslations('common');
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const { submit, pending, message, invalid } = useSubmit();

  async function finish(task: () => Promise<unknown>) {
    if (!(await submit(task))) return;
    router.refresh();
    onClose();
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void finish(() => save(form));
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {message && <Notice tone="danger">{message}</Notice>}
        {children(invalid)}
        <Button type="submit" variant={danger ? 'danger' : 'primary'} pending={pending}>
          {submitLabel ?? tc('save')}
        </Button>
      </form>
      {remove && !asking && (
        <Button variant="secondary" className="mt-3 w-full" onClick={() => setAsking(true)}>
          {remove.label}
        </Button>
      )}
      {remove && asking && (
        <div role="group" aria-label={remove.label} className="mt-4 grid gap-3 rounded-control bg-red-tint p-4">
          <p>{remove.question}</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="danger" pending={pending} onClick={() => void finish(remove.run)}>
              {remove.label}
            </Button>
            <Button variant="secondary" autoFocus onClick={() => setAsking(false)}>
              {tc('no')}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
