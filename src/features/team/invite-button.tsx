'use client';

import { UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import { Field } from '@/components/field';
import { Notice } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import { useSubmit } from '@/lib/use-submit';
import { RoleSelect } from './role-select';

function InviteDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations('team');
  const ta = useTranslations('auth');
  const tf = useTranslations('fields');
  const router = useRouter();
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const sent = await submit(() => apiSend('POST', '/invitations', { phone: text(form, 'phone'), role: text(form, 'role') }));
    if (!sent) return;
    router.refresh();
    onClose();
  }

  return (
    <Dialog title={t('invite')} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        <p className="text-muted">{t('inviteText')}</p>
        {message && <Notice tone="danger">{message}</Notice>}
        <Field name="phone" type="tel" autoComplete="off" required label={ta('phone')} hint={ta('phoneHint')} error={invalid('phone') && tf('phone')} />
        <RoleSelect defaultValue="JUNIOR" />
        <Button type="submit" pending={pending}>
          {t('sendInvite')}
        </Button>
      </form>
    </Dialog>
  );
}

export function InviteButton() {
  const t = useTranslations('team');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={UserPlus} onClick={() => setOpen(true)}>
        {t('invite')}
      </Button>
      {open && <InviteDialog onClose={() => setOpen(false)} />}
    </>
  );
}
