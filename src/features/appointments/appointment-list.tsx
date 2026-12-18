import { MapPin } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import Link from 'next/link';
import { PhoneLink } from '@/components/detail-list';
import { linkClass } from '@/features/auth/auth-heading';
import { useCaseText } from '@/features/cases/case-text';
import { DayLabel } from '@/features/hearings/day-label';
import { formatPhone, timeToDate } from '@/lib/format';
import type { Appointment, Person } from '@/lib/types';
import { EditAppointmentButton } from './appointment-dialog';

interface AppointmentListProps {
  appointments: Appointment[];
  today: string;
  canWrite: boolean;
  team: Person[];
  /** Off in a list where every row has the same date. */
  showDate?: boolean;
}

export function AppointmentList({ appointments, today, canWrite, team, showDate = true }: AppointmentListProps) {
  const t = useTranslations('appointments');
  const text = useCaseText();
  const format = useFormatter();
  const time = (value: string) => format.dateTime(timeToDate(value), { timeStyle: 'short' });
  return (
    <ul className="@container divide-y divide-line">
      {appointments.map((item) => (
        <li key={item.id} className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-center">
          <div className="grid min-w-0 gap-1">
            {showDate && <DayLabel day={item.date} today={today} />}
            <p className="font-medium">
              {item.endTime ? t('timeRange', { start: time(item.startTime), end: time(item.endTime) }) : time(item.startTime)}
            </p>
            <p className="font-semibold break-words">{item.title}</p>
            {item.client && (
              <p className="flex flex-wrap gap-x-3">
                <Link href={`/clients/${item.client.id}`} className={linkClass}>
                  {item.client.name}
                </Link>
                {item.client.phone && <PhoneLink phone={item.client.phone} text={formatPhone(item.client.phone)} />}
              </p>
            )}
            {item.case && (
              <Link href={`/cases/${item.case.id}`} className="text-sm font-medium text-green hover:underline">
                {text.title(item.case)}
              </Link>
            )}
            {item.place && (
              <p className="flex items-start gap-1.5 text-sm">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
                {item.place}
              </p>
            )}
            {item.member && <p className="text-sm text-muted">{item.member.name}</p>}
            {item.note && <p className="line-clamp-2 text-sm break-words">{item.note}</p>}
          </div>
          {canWrite && <EditAppointmentButton appointment={item} team={team} />}
        </li>
      ))}
    </ul>
  );
}
