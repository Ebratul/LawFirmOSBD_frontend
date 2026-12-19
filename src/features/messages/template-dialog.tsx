'use client';

import { Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { Button } from '@/components/button';
import { Field, TextArea } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { apiSend } from '@/lib/api-client';
import { text as valueOf } from '@/lib/format';
import { BLANKS, MAX_SMS } from '@/lib/sms';
import type { SmsTemplate } from '@/lib/types';

interface TemplateDialogProps {
  /** Without an id it is a new template that starts with this text. */
  template?: Omit<SmsTemplate, 'id'> & { id?: string };
  onClose: () => void;
}

function TemplateDialog({ template, onClose }: TemplateDialogProps) {
  const t = useTranslations('messages');
  const blanks = BLANKS[useLocale()];
  const [text, setText] = useState(template?.text ?? '');
  const area = useRef<HTMLDivElement>(null);
  const id = template?.id;

  /** Puts the blank where the cursor is. */
  function insert(blank: string) {
    const field = area.current?.querySelector('textarea');
    const start = field?.selectionStart ?? text.length;
    const end = field?.selectionEnd ?? text.length;
    setText((text.slice(0, start) + blank + text.slice(end)).slice(0, MAX_SMS));
    field?.focus();
  }

  return (
    <FormDialog
      title={id ? t('editTemplate') : t('addTemplate')}
      onClose={onClose}
      save={(form) => {
        const body = { title: valueOf(form, 'title'), text };
        return id ? apiSend('PUT', `/sms-templates/${id}`, body) : apiSend('POST', '/sms-templates', body);
      }}
      remove={id ? { label: t('removeTemplate'), question: t('removeTemplateText'), run: () => apiSend('POST', `/sms-templates/${id}/remove`) } : undefined}
    >
      {(invalid) => (
        <>
          <Field name="title" required maxLength={80} autoComplete="off" defaultValue={template?.title} label={t('templateTitle')} error={invalid('title') && t('badTitle')} />
          <div ref={area}>
            <TextArea name="text" required rows={5} maxLength={MAX_SMS} value={text} onChange={(event) => setText(event.target.value)} label={t('text')} hint={t('blanksHint')} error={invalid('text') && t('badTemplate')} />
          </div>
          <div role="group" aria-label={t('insertLabel')} className="flex flex-wrap gap-2">
            {Object.values(blanks).map((blank) => (
              <Button key={blank} variant="secondary" className="px-3" onClick={() => insert(blank)}>
                {blank}
              </Button>
            ))}
          </div>
        </>
      )}
    </FormDialog>
  );
}

export function AddTemplateButton({ start }: { start?: { title: string; text: string } }) {
  const t = useTranslations('messages');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={start ? 'secondary' : 'primary'} icon={Plus} aria-label={start && t('useStarter', { title: start.title })} onClick={() => setOpen(true)}>
        {start ? t('use') : t('addTemplate')}
      </Button>
      {open && <TemplateDialog template={start} onClose={() => setOpen(false)} />}
    </>
  );
}

export function EditTemplateButton({ template }: { template: SmsTemplate }) {
  const t = useTranslations('messages');
  const tc = useTranslations('common');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" aria-label={t('editLabel', { title: template.title })} onClick={() => setOpen(true)}>
        {tc('edit')}
      </Button>
      {open && <TemplateDialog template={template} onClose={() => setOpen(false)} />}
    </>
  );
}
