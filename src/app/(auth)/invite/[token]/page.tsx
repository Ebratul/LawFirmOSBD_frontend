import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AuthHeading } from '@/features/auth/auth-heading';
import { InviteForm } from '@/features/auth/invite-form';
import { apiLookup } from '@/lib/api-server';
import type { InvitationPreview } from '@/lib/types';

export const metadata: Metadata = { robots: { index: false } };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invitation = await apiLookup<InvitationPreview>('/invitations/lookup', { token });
  const t = await getTranslations('auth');
  const tr = await getTranslations('roles');

  if (!invitation) return <AuthHeading title={t('inviteInvalidTitle')}>{t('inviteInvalidText')}</AuthHeading>;
  return (
    <>
      <AuthHeading title={t('inviteTitle', { firm: invitation.firmName })}>
        {t('inviteText', { role: tr(invitation.role), phone: invitation.phone })}
      </AuthHeading>
      <InviteForm token={token} hasAccount={invitation.hasAccount} />
    </>
  );
}
