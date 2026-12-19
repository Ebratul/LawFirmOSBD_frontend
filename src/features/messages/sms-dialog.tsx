'use client';

import { MessageSquare } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/button';
import { SelectField, TextArea } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { apiSend } from '@/lib/api-client';
import { ApiError } from '@/lib/api-error';
import { formatPhone } from '@/lib/format';
import { fillBlanks, MAX_SMS, signSms, smsParts, type BlankValues } from '@/lib/sms';
import type { SmsMessage, SmsTemplate } from '@/lib/types';

interface SmsDialogProps {
  /** One of the two: a case, or a client for something without a case. */
  link: { caseId: string } | { clientId: string };
  client: { name: string; phone: string };
  firmName: string;
  templates: SmsTemplate[];
  /** For the open places in a template. The name is the client's. */
  values: Omit<BlankValues, 'name'>;
}

function SmsDialog({ link, client, firmName, templates, values, onClose }: SmsDialogProps & { onClose: () => void }) {
  const t = useTranslations('messages');
  const tc = useTranslations('common');
  const [text, setText] = useState('');
  // Stays the same while the answer is unknown to us, so a second try after a lost connection cannot send it twice.
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const full = signSms(text, firmName);

  async function save() {
    const { status } = await apiSend<Pick<SmsMessage, 'status'>>('POST', '/messages', { ...link, requestId, text });
    if (status === 'FAILED' || status === 'UNKNOWN') {
      setRequestId(crypto.randomUUID());
      throw new ApiError(0, `SMS_${status}`);
    }
  }

  return (
    <FormDialog title={t('sendTitle')} submitLabel={t('send')} save={save} onClose={onClose}>
      {(invalid) => (
        <>
          <p>
            {client.name} · <span className="tabular-nums">{formatPhone(client.phone)}</span>
          </p>
          {templates.length > 0 && (
            <SelectField
              name="template"
              defaultValue=""
              label={tc('optional', { label: t('template') })}
              onChange={(event) => {
                const template = templates.find(({ id }) => id === event.target.value);
                if (template) setText(fillBlanks(template.text, { ...values, name: client.name }));
              }}
            >
              <option value="">{tc('choose')}</option>
              {templates.map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </SelectField>
          )}
          <TextArea name="text" required rows={5} maxLength={MAX_SMS} value={text} onChange={(event) => setText(event.target.value)} label={t('text')} hint={t('textHint')} error={invalid('text') && t('badText')} />
          <div className="grid gap-1">
            <p className="font-medium">{t('preview')}</p>
            <p className="rounded-control bg-green-tint px-3 py-2.5 break-words whitespace-pre-line">{full}</p>
            <p aria-live="polite" className="text-sm text-muted">
              {t('parts', { count: smsParts(full) })}
            </p>
          </div>
        </>
      )}
    </FormDialog>
  );
}

export function SendSmsButton(props: SmsDialogProps) {
  const t = useTranslations('messages');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" icon={MessageSquare} onClick={() => setOpen(true)}>
        {t('send')}
      </Button>
      {open && <SmsDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}
