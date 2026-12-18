'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Dialog } from '@/components/dialog';
import { Notice, StatusPill } from '@/components/status';
import { apiSend } from '@/lib/api-client';
import { formatPhone, text } from '@/lib/format';
import type { Member } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';
import { RoleSelect } from './role-select';

function EditMember({ member, onClose }: { member: Member; onClose: () => void }) {
  const t = useTranslations('team');
  const tc = useTranslations('common');
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const { submit, pending, message } = useSubmit();

  async function update(change: { role?: string; status?: Member['status'] }) {
    if (!(await submit(() => apiSend('PATCH', `/members/${member.id}`, change)))) return;
    router.refresh();
    onClose();
  }

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void update({ role: text(new FormData(event.currentTarget), 'role') });
  }

  return (
    <Dialog title={confirming ? t('disable') : t('editTitle', { name: member.name })} onClose={onClose}>
      <div className="grid gap-4">
        {message && <Notice tone="danger">{message}</Notice>}
        {confirming ? (
          <>
            <p>{t('disableText', { name: member.name })}</p>
            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="secondary" autoFocus onClick={() => setConfirming(false)}>
                {tc('cancel')}
              </Button>
              <Button variant="danger" pending={pending} onClick={() => void update({ status: 'DISABLED' })}>
                {t('disable')}
              </Button>
            </div>
          </>
        ) : (
          <>
            <form onSubmit={onSubmit} className="grid gap-4">
              <RoleSelect defaultValue={member.role} />
              <Button type="submit" pending={pending}>
                {tc('save')}
              </Button>
            </form>
            <div className="grid border-t border-line pt-4">
              {member.status === 'ACTIVE' ? (
                <Button variant="secondary" className="text-red" onClick={() => setConfirming(true)}>
                  {t('disable')}
                </Button>
              ) : (
                <Button variant="secondary" pending={pending} onClick={() => void update({ status: 'ACTIVE' })}>
                  {t('enable')}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}

export function MemberList({ members, myUserId, canManage }: { members: Member[]; myUserId: string; canManage: boolean }) {
  const t = useTranslations('team');
  const tr = useTranslations('roles');
  const [editing, setEditing] = useState<Member>();
  return (
    <Card title={t('members')}>
      <ul className="divide-y divide-line">
        {members.map((member) => {
          const isMe = member.userId === myUserId;
          return (
            <li key={member.id} className="grid items-center gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_180px_110px_96px]">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {member.name} {isMe && <span className="font-normal text-muted">({t('you')})</span>}
                </p>
                <p className="text-sm text-muted tabular-nums">{formatPhone(member.phone)}</p>
              </div>
              <p>{tr(member.role)}</p>
              <div>
                <StatusPill tone={member.status === 'ACTIVE' ? 'success' : 'danger'}>
                  {member.status === 'ACTIVE' ? t('active') : t('disabled')}
                </StatusPill>
              </div>
              {canManage && !isMe && (
                <Button variant="secondary" className="px-3 max-sm:justify-self-start" aria-label={t('editLabel', { name: member.name })} onClick={() => setEditing(member)}>
                  {t('edit')}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {editing && <EditMember member={editing} onClose={() => setEditing(undefined)} />}
    </Card>
  );
}
