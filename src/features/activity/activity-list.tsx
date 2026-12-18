import { useFormatter, useTranslations } from 'next-intl';
import { formatPhone } from '@/lib/format';
import { ROLES, type Activity, type Role } from '@/lib/types';

const isRole = (value: string | undefined): value is Role => ROLES.includes(value as Role);

export function ActivityList({ items }: { items: Activity[] }) {
  const t = useTranslations('activity');
  const tr = useTranslations('roles');
  const format = useFormatter();

  function describe({ action, metadata }: Activity): string {
    const role = (value: string | undefined) => (isRole(value) ? tr(value) : '');
    const { name = '', from, to, phone = '' } = metadata;
    switch (action) {
      case 'firm.created':
        return t('firm_created');
      case 'firm.renamed':
        return t('firm_renamed', { to: to ?? '' });
      case 'member.joined':
        return t('member_joined', { role: role(metadata.role) });
      case 'member.role_changed':
        return t('member_role_changed', { name, from: role(from), to: role(to) });
      case 'member.disabled':
        return t('member_disabled', { name });
      case 'member.enabled':
        return t('member_enabled', { name });
      case 'invitation.sent':
        return t('invitation_sent', { phone: formatPhone(phone), role: role(metadata.role) });
      case 'invitation.revoked':
        return t('invitation_revoked');
    }
  }

  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="py-3 first:pt-0 last:pb-0">
          <p className="break-words">
            <span className="font-semibold">{item.actor.name}</span> {describe(item)}
          </p>
          <time dateTime={item.createdAt} className="text-sm text-muted">
            {format.dateTime(new Date(item.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}
          </time>
        </li>
      ))}
    </ul>
  );
}
