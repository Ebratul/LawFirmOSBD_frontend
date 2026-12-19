'use client';

import { UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Field, SelectField, TextArea } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { formatPhone, text } from '@/lib/format';
import type { Client } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

interface ClientDialogProps {
  client?: Client;
  /** Where to go after adding a client. The new id is put at the end. */
  nextPath?: string;
  onClose: () => void;
}

function ClientDialog({ client, nextPath = '/clients/', onClose }: ClientDialogProps) {
  const t = useTranslations('clients');
  const tc = useTranslations('common');
  const tf = useTranslations('fields');
  const router = useRouter();
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      type: text(form, 'type'),
      name: text(form, 'name'),
      phone: text(form, 'phone').trim() || null,
      contactName: text(form, 'contactName'),
      address: text(form, 'address'),
      note: text(form, 'note'),
      smsAllowed: form.has('smsAllowed'),
    };
    await submit(async () => {
      if (client) {
        await apiSend('PUT', `/clients/${client.id}`, body);
        router.refresh();
        onClose();
      } else {
        const { id } = await apiSend<{ id: string }>('POST', '/clients', body);
        router.push(`${nextPath}${id}`);
      }
    });
  }

  return (
    <Dialog title={client ? t('editTitle') : t('add')} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {message && <Notice tone="danger">{message}</Notice>}
        <Field name="name" maxLength={150} autoComplete="off" required defaultValue={client?.name} label={t('name')} error={invalid('name') && tf('name')} />
        <Field name="phone" type="tel" autoComplete="off" defaultValue={client?.phone ? formatPhone(client.phone) : ''} label={tc('optional', { label: t('phone') })} error={invalid('phone') && tf('phone')} />
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input type="checkbox" name="smsAllowed" defaultChecked={client?.smsAllowed ?? true} className="mt-0.5 size-5 shrink-0 accent-green" />
          <span>
            {t('smsAllowed')}
            <span className="block text-sm text-muted">{t('smsAllowedHint')}</span>
          </span>
        </label>
        <SelectField name="type" defaultValue={client?.type} label={t('type')}>
          <option value="INDIVIDUAL">{t('INDIVIDUAL')}</option>
          <option value="ORGANIZATION">{t('ORGANIZATION')}</option>
        </SelectField>
        <Field name="contactName" maxLength={150} autoComplete="off" defaultValue={client?.contactName ?? ''} label={tc('optional', { label: t('contactName') })} hint={t('contactHint')} />
        <Field name="address" maxLength={300} autoComplete="off" defaultValue={client?.address ?? ''} label={tc('optional', { label: t('address') })} />
        <TextArea name="note" rows={3} maxLength={2000} defaultValue={client?.note ?? ''} label={tc('optional', { label: t('note') })} />
        <Button type="submit" pending={pending}>
          {tc('save')}
        </Button>
      </form>
    </Dialog>
  );
}

export function AddClientButton({ nextPath, variant }: { nextPath?: string; variant?: 'primary' | 'secondary' }) {
  const t = useTranslations('clients');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={UserPlus} variant={variant} onClick={() => setOpen(true)}>
        {t('add')}
      </Button>
      {open && <ClientDialog nextPath={nextPath} onClose={() => setOpen(false)} />}
    </>
  );
}

export function EditClientButton({ client }: { client: Client }) {
  const tc = useTranslations('common');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {tc('edit')}
      </Button>
      {open && <ClientDialog client={client} onClose={() => setOpen(false)} />}
    </>
  );
}
