'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Notice, StatusPill } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { formatPhone } from '@/lib/format';
import type { Invitation } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

export function InvitationList({ invitations }: { invitations: Invitation[] }) {
  const t = useTranslations('team');
  const tr = useTranslations('roles');
  const format = useFormatter();
  const router = useRouter();
  const { submit, pending, message } = useSubmit();

  async function revoke(id: string) {
    if (await submit(() => apiSend('DELETE', `/invitations/${id}`))) router.refresh();
  }

  return (
    <Card title={t('pendingTitle')}>
      {message && <Notice tone="danger">{message}</Notice>}
      {invitations.length === 0 && <p className="text-muted">{t('pendingEmpty')}</p>}
      <ul className="divide-y divide-line">
        {invitations.map((invitation) => {
          const phone = formatPhone(invitation.phone);
          const date = format.dateTime(new Date(invitation.expiresAt), { day: 'numeric', month: 'long' });
          return (
            <li key={invitation.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0">
              <div className="mr-auto">
                <p className="font-semibold tabular-nums">{phone}</p>
                <p className="text-sm text-muted">{tr(invitation.role)}</p>
              </div>
              <StatusPill tone="pending">{t('expires', { date })}</StatusPill>
              <Button variant="secondary" className="px-3" disabled={pending} aria-label={t('revokeLabel', { phone })} onClick={() => void revoke(invitation.id)}>
                {t('revoke')}
              </Button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
