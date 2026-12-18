import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/card';
import { InviteButton } from '@/features/team/invite-button';
import { InvitationList } from '@/features/team/invitation-list';
import { MemberList } from '@/features/team/member-list';
import { allows, apiGet, getMe } from '@/lib/api-server';
import type { Invitation, Member } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('team'))('title') };
}

export default async function TeamPage() {
  const me = await getMe();
  const t = await getTranslations('team');
  const canManage = allows(me, 'member:manage');
  const [{ data: members }, invitations] = await Promise.all([
    apiGet<Member[]>('/members'),
    canManage ? apiGet<Invitation[]>('/invitations') : undefined,
  ]);
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} action={canManage && <InviteButton />} />
      <MemberList members={members} myUserId={me.user.id} canManage={canManage} />
      {invitations && <InvitationList invitations={invitations.data} />}
    </>
  );
}
