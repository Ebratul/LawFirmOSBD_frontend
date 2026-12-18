import { CalendarX, ClipboardPen, Gavel, Scale } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card, PageHeader } from '@/components/card';
import { StatCard } from '@/components/stat-card';
import { StatusPill } from '@/components/status';
import { ActivityList } from '@/features/activity/activity-list';
import { AppointmentList } from '@/features/appointments/appointment-list';
import { linkClass } from '@/features/auth/auth-heading';
import { MoneyStats } from '@/features/fees/money-stats';
import { HearingList } from '@/features/hearings/hearing-list';
import { TaskList } from '@/features/tasks/task-list';
import { loadTeam } from '@/features/team/load-team';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay, shiftDay } from '@/lib/format';
import type { Activity, Appointment, CaseRow, HearingRow, Me, Member, Task } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('nav'))('dashboard') };
}

const count = async (path: string): Promise<number> => (await apiGet<unknown[]>(`${path}&limit=1`)).meta?.total ?? 0;

async function CaseStats({ hasHearings, today }: { hasHearings: boolean; today: string }) {
  const t = await getTranslations('dashboard');
  const format = await getFormatter();
  const [due, pending, undated, open] = await Promise.all([
    hasHearings ? count(`/hearings?from=${today}&to=${today}`) : 0,
    hasHearings ? count('/hearings?pending=true') : 0,
    hasHearings ? count('/cases?undated=true') : 0,
    count('/cases?status=OPEN'),
  ]);
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
      {hasHearings && (
        <>
          <StatCard icon={Gavel} label={t('statToday')} value={format.number(due)} href="/hearings" />
          <StatCard icon={ClipboardPen} label={t('statPending')} value={format.number(pending)} href="/hearings?view=pending" alert={pending > 0} />
          <StatCard icon={CalendarX} label={t('statUndated')} value={format.number(undated)} href="/hearings?view=undated" alert={undated > 0} />
        </>
      )}
      <StatCard icon={Scale} label={t('statOpen')} value={format.number(open)} href="/cases" />
    </div>
  );
}

async function DayCard({ day, today, canWrite }: { day: string; today: string; canWrite: boolean }) {
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const { data } = await apiGet<HearingRow[]>(`/hearings?from=${day}&to=${day}&limit=10`);
  const isToday = day === today;
  return (
    <Card title={isToday ? t('todayTitle') : t('tomorrowTitle')} action={<Link href={`/hearings?date=${day}`} className={linkClass}>{tc('seeAll')}</Link>}>
      {data.length === 0 && <p className="text-muted">{isToday ? t('todayEmpty') : t('tomorrowEmpty')}</p>}
      <HearingList hearings={data} today={today} canWrite={canWrite && isToday} showDate={false} />
    </Card>
  );
}

async function TodayAppointments({ me, today }: { me: Me; today: string }) {
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const { data } = await apiGet<Appointment[]>(`/appointments?from=${today}&to=${today}&limit=10`);
  return (
    <Card title={t('appointmentsTitle')} action={<Link href="/calendar" className={linkClass}>{tc('seeAll')}</Link>}>
      {data.length === 0 && <p className="text-muted">{t('appointmentsEmpty')}</p>}
      <AppointmentList appointments={data} today={today} canWrite={allows(me, 'calendar:write')} team={await loadTeam()} showDate={false} />
    </Card>
  );
}

async function MyTasks({ me, today }: { me: Me; today: string }) {
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const { data } = await apiGet<Task[]>(`/tasks?assigneeId=${me.user.id}&limit=5`);
  return (
    <Card title={t('tasksTitle')} action={<Link href="/tasks" className={linkClass}>{tc('seeAll')}</Link>}>
      {data.length === 0 && <p className="text-muted">{t('tasksEmpty')}</p>}
      <TaskList tasks={data} today={today} canWrite={allows(me, 'task:write')} team={await loadTeam()} />
    </Card>
  );
}

/** Leads a new chamber through its first steps, then goes away. */
async function SetupCard({ teamSize, hasCase }: { teamSize: number; hasCase: boolean }) {
  const t = await getTranslations('dashboard');
  const invited = teamSize > 1;
  if (invited && hasCase) return null;
  const steps = [
    { done: true, title: t('stepAccount') },
    { done: hasCase, title: hasCase ? t('stepCaseDone') : t('stepCase'), text: t('stepCaseText'), href: '/cases/new', action: t('stepCaseAction') },
    { done: invited, title: invited ? t('stepTeamDone', { count: teamSize }) : t('stepTeam'), text: t('stepTeamText'), href: '/team', action: t('stepTeamAction') },
  ];
  return (
    <Card title={t('setupTitle')}>
      <ol className="divide-y divide-line">
        {steps.map(({ done, title, text, href, action }) => (
          <li key={title} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div>
              <p className="font-medium">{title}</p>
              {!done && <p className="text-sm text-muted">{text}</p>}
              {!done && href && (
                <Link href={href} className={linkClass}>
                  {action}
                </Link>
              )}
            </div>
            <StatusPill tone={done ? 'success' : 'pending'}>{done ? t('done') : t('todo')}</StatusPill>
          </li>
        ))}
      </ol>
    </Card>
  );
}

async function OwnerCards({ hasCases }: { hasCases: boolean }) {
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const [{ data: members }, { data: activity }, cases] = await Promise.all([
    apiGet<Member[]>('/members'),
    apiGet<Activity[]>('/activity?limit=5'),
    hasCases ? apiGet<CaseRow[]>('/cases?limit=1') : undefined,
  ]);
  const teamSize = members.filter((member) => member.status === 'ACTIVE').length;
  return (
    <>
      <SetupCard teamSize={teamSize} hasCase={(cases?.meta?.total ?? 0) > 0} />
      <Card title={t('activityTitle')} action={<Link href="/activity" className={linkClass}>{tc('seeAll')}</Link>}>
        <ActivityList items={activity} />
      </Card>
    </>
  );
}

export default async function DashboardPage() {
  const me = await getMe();
  const t = await getTranslations('dashboard');
  const format = await getFormatter();
  const today = dhakaDay(new Date());
  const hasCases = me.features.includes('CASES');
  const hasHearings = me.features.includes('HEARINGS');
  const canWrite = allows(me, 'case:write');
  return (
    <>
      <PageHeader title={t('title')} description={format.dateTime(new Date(), { dateStyle: 'full' })} />
      {hasCases && <CaseStats hasHearings={hasHearings} today={today} />}
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        {hasHearings && (
          <>
            <DayCard day={today} today={today} canWrite={canWrite} />
            <DayCard day={shiftDay(today, 1)} today={today} canWrite={canWrite} />
          </>
        )}
        {me.features.includes('CALENDAR') && <TodayAppointments me={me} today={today} />}
        {me.features.includes('TASKS') && <MyTasks me={me} today={today} />}
        {allows(me, 'activity:read') && <OwnerCards hasCases={hasCases} />}
      </div>
      {me.features.includes('FEES') && allows(me, 'fee:read') && <MoneyStats />}
    </>
  );
}
