import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';
import { StatusPill } from '@/components/status';
import type { Reminder } from '@/lib/types';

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

export function SmsState({ state }: { state: Reminder['state'] }) {
  const t = useTranslations('reminders');
  return (
    <div>
      <StatusPill tone={TONES[state]}>{t(state)}</StatusPill>
    </div>
  );
}
