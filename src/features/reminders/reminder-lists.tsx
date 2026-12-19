import { useFormatter, useTranslations } from 'next-intl';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { PhoneLink } from '@/components/detail-list';
import { StatusPill } from '@/components/status';
import { linkClass } from '@/features/auth/auth-heading';
import { useCaseText } from '@/features/cases/case-text';
import { formatPhone } from '@/lib/format';
import type { CaseSummary, Reminder, SmsMessage } from '@/lib/types';

/** Red means that somebody must call the client. */
const TONES: Record<Reminder['state'], ComponentProps<typeof StatusPill>['tone']> = {
  WAITING: 'pending',
  SENDING: 'pending',
  SENT: 'success',
  FAILED: 'danger',
  UNKNOWN: 'danger',
  OFF: 'neutral',
  NO_PHONE: 'danger',
  NOT_ALLOWED: 'neutral',
  TOO_LATE: 'danger',
};

const ROW = 'grid gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center';

function State({ state }: { state: Reminder['state'] }) {
  const t = useTranslations('reminders');
  return (
    <div>
      <StatusPill tone={TONES[state]}>{t(state)}</StatusPill>
    </div>
  );
}

function CaseLines({ legalCase }: { legalCase: CaseSummary }) {
  const text = useCaseText();
  return (
    <>
      <Link href={`/cases/${legalCase.id}`} className={linkClass}>
        {text.title(legalCase)}
      </Link>
      <p className="text-sm text-muted">
        {text.reference(legalCase)} · {text.court(legalCase)}
      </p>
    </>
  );
}

export function TomorrowList({ reminders }: { reminders: Reminder[] }) {
  return (
    <ul className="divide-y divide-line">
      {reminders.map((reminder) => (
        <li key={reminder.id} className={ROW}>
          <div className="min-w-0 break-words">
            <CaseLines legalCase={reminder.case} />
            {reminder.case.client.phone && <PhoneLink phone={reminder.case.client.phone} text={formatPhone(reminder.case.client.phone)} />}
          </div>
          <State state={reminder.state} />
        </li>
      ))}
    </ul>
  );
}

export function SentList({ messages }: { messages: SmsMessage[] }) {
  const format = useFormatter();
  return (
    <ul className="divide-y divide-line">
      {messages.map((message) => (
        <li key={message.id} className={ROW}>
          <div className="grid min-w-0 gap-1 break-words">
            <CaseLines legalCase={message.case} />
            <p lang="bn">{message.text}</p>
            <p className="text-sm text-muted">
              {formatPhone(message.phone)} ·{' '}
              <time dateTime={message.createdAt}>{format.dateTime(new Date(message.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}</time>
            </p>
          </div>
          <State state={message.status} />
        </li>
      ))}
    </ul>
  );
}
