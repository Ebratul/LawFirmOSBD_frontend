import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { TabLinks } from '@/components/tab-links';
import { DayAgenda } from '@/features/calendar/day-agenda';
import { KIND_KEYS, KINDS } from '@/features/calendar/kinds';
import { shiftMonth, weeksOf } from '@/features/calendar/month';
import { MonthGrid } from '@/features/calendar/month-grid';
import { lockedSection } from '@/features/shell/section-gate';
import { apiGet, getMe } from '@/lib/api-server';
import { dayToDate, dhakaDay, isDay } from '@/lib/format';
import type { CalendarDay } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('calendar'))('title') };
}

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ date?: string; who?: string }> }) {
  const locked = await lockedSection('calendar');
  if (locked) return locked;

  const params = await searchParams;
  const me = await getMe();
  const today = dhakaDay(new Date());
  const day = isDay(params.date) ? params.date : today;
  const mine = params.who === 'me';
  const weeks = weeksOf(day);
  const { data } = await apiGet<CalendarDay[]>(
    `/calendar?${new URLSearchParams({
      from: weeks[0]?.[0] ?? day,
      to: weeks.at(-1)?.at(-1) ?? day,
      ...(mine && { memberId: me.user.id }),
    })}`,
  );

  const t = await getTranslations('calendar');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const href = (date: string, onlyMine = mine) => `/calendar?${new URLSearchParams({ date, ...(onlyMine && { who: 'me' }) })}`;
  const kinds = KIND_KEYS.filter(
    (kind) => (kind !== 'hearings' || me.features.includes('HEARINGS')) && (kind !== 'tasks' || me.features.includes('TASKS')),
  );
  return (
    <>
      <PageHeader title={t('title')} />
      <TabLinks
        label={t('whoLabel')}
        tabs={[
          { href: href(day, false), label: t('everyone'), current: !mine },
          { href: href(day, true), label: t('mine'), current: mine },
        ]}
      />
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card
          title={format.dateTime(dayToDate(day), { month: 'long', year: 'numeric' })}
          action={
            <div className="flex gap-2">
              <Link href={href(shiftMonth(day, -1))} scroll={false} aria-label={t('previousMonth')} className={`${buttonClass('secondary')} px-3`}>
                <ChevronLeft aria-hidden className="size-5" />
              </Link>
              <Link href={href(today)} scroll={false} className={`${buttonClass('secondary')} px-4`}>
                {tc('today')}
              </Link>
              <Link href={href(shiftMonth(day, 1))} scroll={false} aria-label={t('nextMonth')} className={`${buttonClass('secondary')} px-3`}>
                <ChevronRight aria-hidden className="size-5" />
              </Link>
            </div>
          }
        >
          <MonthGrid weeks={weeks} days={data} day={day} today={today} href={href} />
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {kinds.map((kind) => {
              const { icon: Icon, className } = KINDS[kind];
              return (
                <li key={kind} className="flex items-center gap-1.5">
                  <Icon aria-hidden className={`size-4 ${className}`} />
                  {t(kind)}
                </li>
              );
            })}
          </ul>
        </Card>
        <DayAgenda day={day} today={today} mine={mine} />
      </div>
    </>
  );
}
