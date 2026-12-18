import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Card } from '@/components/card';
import { AddAppointmentButton } from '@/features/appointments/appointment-dialog';
import { AppointmentList } from '@/features/appointments/appointment-list';
import { linkClass } from '@/features/auth/auth-heading';
import { HearingList } from '@/features/hearings/hearing-list';
import { TaskList } from '@/features/tasks/task-list';
import { loadTeam } from '@/features/team/load-team';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dayToDate } from '@/lib/format';
import type { Appointment, HearingRow, PageMeta, Task } from '@/lib/types';
import { KINDS, type Kind } from './kinds';

const LIMIT = 50;

interface Found<T> {
  data: T[];
  meta?: PageMeta;
}
const NOTHING = { data: [] };

/** Everything on one day, using the same lists as the other pages. */
export async function DayAgenda({ day, today, mine }: { day: string; today: string; mine: boolean }) {
  const me = await getMe();
  const who = (key: string): Record<string, string> => (mine ? { [key]: me.user.id } : {});
  const load = <T,>(path: string, query: Record<string, string>) =>
    apiGet<T[]>(`${path}?${new URLSearchParams({ ...query, limit: String(LIMIT) })}`);
  const [hearings, appointments, tasks, team]: [Found<HearingRow>, Found<Appointment>, Found<Task>, Awaited<ReturnType<typeof loadTeam>>] =
    await Promise.all([
      me.features.includes('HEARINGS') ? load<HearingRow>('/hearings', { from: day, to: day, ...who('responsibleId') }) : NOTHING,
      load<Appointment>('/appointments', { from: day, to: day, ...who('memberId') }),
      me.features.includes('TASKS') ? load<Task>('/tasks', { dueOn: day, ...who('assigneeId') }) : NOTHING,
      loadTeam(),
    ]);

  const t = await getTranslations('calendar');
  const format = await getFormatter();
  const canWrite = allows(me, 'calendar:write');
  const parts: { kind: Kind; list: Found<unknown>; more?: string; content: ReactNode }[] = [
    {
      kind: 'hearings',
      list: hearings,
      more: `/hearings?date=${day}`,
      content: <HearingList hearings={hearings.data} today={today} canWrite={allows(me, 'case:write')} showDate={false} />,
    },
    {
      kind: 'appointments',
      list: appointments,
      content: <AppointmentList appointments={appointments.data} today={today} canWrite={canWrite} team={team} showDate={false} />,
    },
    {
      kind: 'tasks',
      list: tasks,
      more: '/tasks?view=all',
      content: <TaskList tasks={tasks.data} today={today} canWrite={allows(me, 'task:write')} team={team} showDate={false} />,
    },
  ];
  const filled = parts.filter(({ list }) => list.data.length > 0);
  return (
    <Card title={format.dateTime(dayToDate(day), { dateStyle: 'full' })}>
      {/* The key gives the form the newly chosen day. */}
      {canWrite && (
        <div className="mb-6">
          <AddAppointmentButton key={day} day={day} team={team} myId={me.user.id} />
        </div>
      )}
      {filled.length === 0 && <p className="text-muted">{t('dayEmpty')}</p>}
      <div className="grid gap-6">
        {filled.map(({ kind, list, more, content }) => {
          const { icon: Icon, className } = KINDS[kind];
          const total = list.meta?.total ?? list.data.length;
          return (
            <section key={kind}>
              <h3 className="mb-3 flex items-center gap-2 border-b border-line pb-2 font-semibold">
                <Icon aria-hidden className={`size-5 ${className}`} />
                {t(`${kind}Count`, { count: total })}
              </h3>
              {content}
              {more && total > LIMIT && (
                <Link href={more} className={linkClass}>
                  {t('more')}
                </Link>
              )}
            </section>
          );
        })}
      </div>
    </Card>
  );
}
