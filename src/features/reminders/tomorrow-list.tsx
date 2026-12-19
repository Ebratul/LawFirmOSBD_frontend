import Link from 'next/link';
import { PhoneLink } from '@/components/detail-list';
import { linkClass } from '@/features/auth/auth-heading';
import { useCaseText } from '@/features/cases/case-text';
import { SmsState } from '@/features/messages/sms-state';
import { formatPhone } from '@/lib/format';
import type { Reminder } from '@/lib/types';

export function TomorrowList({ reminders }: { reminders: Reminder[] }) {
  const text = useCaseText();
  return (
    <ul className="divide-y divide-line">
      {reminders.map(({ id, state, case: legalCase }) => (
        <li key={id} className="grid gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="min-w-0 break-words">
            <Link href={`/cases/${legalCase.id}`} className={linkClass}>
              {text.title(legalCase)}
            </Link>
            <p className="text-sm text-muted">
              {text.reference(legalCase)} · {text.court(legalCase)}
            </p>
            {legalCase.client.phone && <PhoneLink phone={legalCase.client.phone} text={formatPhone(legalCase.client.phone)} />}
          </div>
          <SmsState state={state} />
        </li>
      ))}
    </ul>
  );
}
