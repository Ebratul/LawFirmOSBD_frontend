import { useFormatter, useTranslations } from 'next-intl';
import Link from 'next/link';
import { linkClass } from '@/features/auth/auth-heading';
import { useCaseText } from '@/features/cases/case-text';
import { formatPhone } from '@/lib/format';
import type { SmsMessage } from '@/lib/types';
import { SmsState } from './sms-state';

/** SMS to clients, with the result and who sent each. */
export function MessageList({ messages, showOwner = true }: { messages: SmsMessage[]; showOwner?: boolean }) {
  const t = useTranslations('messages');
  const text = useCaseText();
  const format = useFormatter();
  return (
    <ul className="divide-y divide-line">
      {messages.map((message) => (
        <li key={message.id} className="grid gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="grid min-w-0 gap-1 break-words">
            {showOwner && (
              <p>
                <Link href={message.case ? `/cases/${message.case.id}` : `/clients/${message.client.id}`} className={linkClass}>
                  {message.case ? text.title(message.case) : message.client.name}
                </Link>
              </p>
            )}
            <p className="whitespace-pre-line">{message.text}</p>
            <p className="text-sm text-muted">
              {formatPhone(message.phone)} ·{' '}
              <time dateTime={message.createdAt}>{format.dateTime(new Date(message.createdAt), { dateStyle: 'medium', timeStyle: 'short' })}</time> ·{' '}
              {message.sentBy?.name ?? t('automatic')}
            </p>
          </div>
          <SmsState state={message.status} />
        </li>
      ))}
    </ul>
  );
}
