'use client';

import { Check, Plus, RotateCcw } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { SuggestField, TextArea } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { Notice } from '@/components/status';
import { PersonField } from '@/features/team/person-field';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { SUGGESTIONS } from '@/lib/suggestions';
import type { Person, Task } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

interface TaskDialogProps {
  task?: Task;
  team: Person[];
  /** The signed-in person, who gets a new task unless another is chosen. */
  myId?: string;
  caseId?: string;
  /** Called with the chosen person after a new task is saved. */
  onAdded?: (assigneeId: string | null) => void;
  onClose: () => void;
}

function TaskDialog({ task, team, myId, caseId, onAdded, onClose }: TaskDialogProps) {
  const t = useTranslations('tasks');
  const tc = useTranslations('common');
  const suggest = SUGGESTIONS[useLocale()];
  const optional = (label: string) => tc('optional', { label });

  async function save(form: FormData) {
    const assigneeId = text(form, 'assigneeId') || null;
    const body = {
      title: text(form, 'title'),
      assigneeId,
      dueOn: text(form, 'dueOn') || null,
      urgent: form.has('urgent'),
      note: text(form, 'note'),
      caseId: task?.case?.id ?? caseId ?? null,
    };
    if (task) return apiSend('PUT', `/tasks/${task.id}`, body);
    await apiSend('POST', '/tasks', body);
    onAdded?.(assigneeId);
  }

  return (
    <FormDialog
      title={task ? t('editTitle') : t('add')}
      onClose={onClose}
      save={save}
      remove={
        task && {
          label: t('cancel'),
          question: t('cancelText'),
          run: () => apiSend('PUT', `/tasks/${task.id}/status`, { status: 'CANCELLED' }),
        }
      }
    >
      {(invalid) => (
        <>
          <SuggestField name="title" options={suggest.task} maxLength={200} required defaultValue={task?.title} label={t('what')} error={invalid('title') && t('badTitle')} />
          <PersonField name="assigneeId" label={t('who')} team={team} current={task?.assignee} defaultValue={task ? undefined : myId} />
          <DateField name="dueOn" label={optional(t('dueOn'))} defaultValue={task?.dueOn ?? ''} error={invalid('dueOn') && t('badDate')} />
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" name="urgent" defaultChecked={task?.urgent} className="size-5 accent-green" />
            {t('urgent')}
          </label>
          <TextArea name="note" rows={3} maxLength={2000} defaultValue={task?.note ?? ''} label={optional(t('note'))} />
        </>
      )}
    </FormDialog>
  );
}

interface AddTaskButtonProps {
  team: Person[];
  myId: string;
  caseId?: string;
  variant?: 'primary' | 'secondary';
  /** Where a task for someone else can be seen, when this page shows only the reader's own. */
  othersPath?: string;
}

export function AddTaskButton({ variant, othersPath, ...props }: AddTaskButtonProps) {
  const t = useTranslations('tasks');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={Plus} variant={variant} onClick={() => setOpen(true)}>
        {t('add')}
      </Button>
      {open && (
        <TaskDialog
          {...props}
          onAdded={(assigneeId) => othersPath && assigneeId !== props.myId && router.push(othersPath)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function TaskActions({ task, team }: { task: Task; team: Person[] }) {
  const t = useTranslations('tasks');
  const tc = useTranslations('common');
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const { submit, pending, message } = useSubmit();
  const waiting = task.status === 'TODO';

  const setStatus = (status: Task['status']) =>
    submit(async () => {
      await apiSend('PUT', `/tasks/${task.id}/status`, { status });
      router.refresh();
    });

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {waiting ? (
          <>
            <Button icon={Check} className="px-4" pending={pending} aria-label={t('doneLabel', { title: task.title })} onClick={() => void setStatus('DONE')}>
              {t('markDone')}
            </Button>
            <Button variant="secondary" className="px-3" aria-label={t('editLabel', { title: task.title })} onClick={() => setEditing(true)}>
              {tc('edit')}
            </Button>
          </>
        ) : (
          <Button variant="secondary" icon={RotateCcw} className="px-3" pending={pending} aria-label={t('reopenLabel', { title: task.title })} onClick={() => void setStatus('TODO')}>
            {t('reopen')}
          </Button>
        )}
      </div>
      {message && <Notice tone="danger">{message}</Notice>}
      {editing && <TaskDialog task={task} team={team} onClose={() => setEditing(false)} />}
    </div>
  );
}
