import { useFormatter, useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { linkClass } from '@/features/auth/auth-heading';
import { dayToDate, formatPhone, isDay, localDigits } from '@/lib/format';
import { ROLES, type Activity, type Role } from '@/lib/types';

/** Where the thing that changed can be seen. */
const PAGES: Partial<Record<string, string>> = { client: '/clients', case: '/cases', payment: '/fees/receipts' };

const isRole = (value: string | undefined): value is Role => ROLES.includes(value as Role);

export function ActivityList({ items }: { items: Activity[] }) {
  const t = useTranslations('activity');
  const tr = useTranslations('roles');
  const format = useFormatter();
  const locale = useLocale();

  function describe({ action, metadata }: Activity): string {
    const role = (value: string | undefined) => (isRole(value) ? tr(value) : '');
    const day = (value = '') => (isDay(value) ? format.dateTime(dayToDate(value), { day: 'numeric', month: 'long' }) : '');
    const { name = '', from, to, phone = '' } = metadata;
    switch (action) {
      case 'firm.created':
        return t('firm_created');
      case 'firm.renamed':
        return t('firm_renamed', { to: to ?? '' });
      case 'firm.exported':
        return t('firm_exported');
      case 'firm.deletion_requested':
        return t('firm_deletion_requested');
      case 'firm.deletion_cancelled':
        return t('firm_deletion_cancelled');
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
      case 'client.created':
        return t('client_created');
      case 'client.updated':
        return t('client_updated');
      case 'client.archived':
        return t('client_archived');
      case 'client.restored':
        return t('client_restored');
      case 'case.created':
        return t('case_created');
      case 'case.updated':
        return t('case_updated');
      case 'case.closed':
        return t('case_closed');
      case 'case.reopened':
        return t('case_reopened');
      case 'hearing.scheduled':
        return t('hearing_scheduled', { date: day(metadata.date) });
      case 'hearing.rescheduled':
        return t('hearing_rescheduled', { from: day(from), to: day(to) });
      case 'hearing.recorded':
        return t('hearing_recorded', { date: day(metadata.date) });
      case 'hearing.corrected':
        return t('hearing_corrected', { date: day(metadata.date) });
      case 'task.created':
        return t('task_created');
      case 'task.updated':
        return t('task_updated');
      case 'task.done':
        return t('task_done');
      case 'task.cancelled':
        return t('task_cancelled');
      case 'task.reopened':
        return t('task_reopened');
      case 'appointment.created':
        return t('appointment_created', { date: day(metadata.date) });
      case 'appointment.updated':
        return t('appointment_updated', { date: day(metadata.date) });
      case 'appointment.cancelled':
        return t('appointment_cancelled', { date: day(metadata.date) });
      case 'document.uploaded':
        return t('document_uploaded');
      case 'document.updated':
        return t('document_updated');
      case 'document.archived':
        return t('document_archived');
      case 'document.restored':
        return t('document_restored');
      case 'fee.added':
        return t('fee_added');
      case 'fee.updated':
        return t('fee_updated');
      case 'fee.cancelled':
        return t('fee_cancelled');
      case 'payment.received':
        return t('payment_received', { number: localDigits(metadata.receipt ?? '', locale) });
      case 'payment.cancelled':
        return t('payment_cancelled', { number: localDigits(metadata.receipt ?? '', locale) });
      case 'reminders.on':
        return t('reminders_on');
      case 'reminders.off':
        return t('reminders_off');
      case 'sms.sent':
        return t('sms_sent');
      case 'template.saved':
        return t('template_saved');
      case 'template.removed':
        return t('template_removed');
      case 'note.added':
        return t('note_added');
      case 'note.updated':
        return t('note_updated');
      case 'note.removed':
        return t('note_removed');
    }
  }

  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="py-3 first:pt-0 last:pb-0">
          <p className="break-words">
            <span className="font-semibold">{item.actor.name}</span> {describe(item)}{' '}
            {PAGES[item.entityType] && (
              <Link href={`${PAGES[item.entityType]}/${item.entityId}`} className={linkClass}>
                {t('open')}
              </Link>
            )}
          </p>
          <time dateTime={item.createdAt} className="text-sm text-muted">
            {format.dateTime(new Date(item.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}
          </time>
        </li>
      ))}
    </ul>
  );
}
