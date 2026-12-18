import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { Field } from '@/components/field';
import { Pagination } from '@/components/pagination';
import { CaseList } from '@/features/cases/case-list';
import { SetDateButton } from '@/features/hearings/hearing-dialogs';
import { HearingList } from '@/features/hearings/hearing-list';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dayToDate, dhakaDay, isDay, pageNumber, shiftDay } from '@/lib/format';
import type { CaseRow, HearingRow } from '@/lib/types';

const LIMIT = 20;
const VIEWS = ['day', 'upcoming', 'pending', 'undated'] as const;
type View = (typeof VIEWS)[number];

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('hearings'))('title') };
}

async function DayPicker({ day, today }: { day: string; today: string }) {
  const t = await getTranslations('hearings');
  const tc = await getTranslations('common');
  const step = (days: number) => `/hearings?date=${shiftDay(day, days)}`;
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex gap-2">
        <Link href={step(-1)} aria-label={t('previousDay')} className={`${buttonClass('secondary')} px-3`}>
          <ChevronLeft aria-hidden className="size-5" />
        </Link>
        <Link href="/hearings" aria-current={day === today ? 'date' : undefined} className={`${buttonClass('secondary')} aria-[current=date]:border-green aria-[current=date]:bg-green-tint`}>
          {tc('today')}
        </Link>
        <Link href={step(1)} aria-label={t('nextDay')} className={`${buttonClass('secondary')} px-3`}>
          <ChevronRight aria-hidden className="size-5" />
        </Link>
      </div>
      {/* The key puts the new day in the field after the arrows are used. */}
      <form key={day} className="flex items-end gap-2">
        <Field name="date" type="date" defaultValue={day} label={t('goToDay')} />
        <button type="submit" className={buttonClass('secondary')}>
          {t('go')}
        </button>
      </form>
    </div>
  );
}

interface Props {
  searchParams: Promise<{ view?: string; date?: string; page?: string }>;
}

export default async function HearingsPage({ searchParams }: Props) {
  const locked = await lockedSection('hearings');
  if (locked) return locked;

  const params = await searchParams;
  const me = await getMe();
  const today = dhakaDay(new Date());
  const view: View = VIEWS.find((item) => item === params.view) ?? 'day';
  const day = isDay(params.date) ? params.date : today;
  const page = pageNumber(params.page);
  const canWrite = allows(me, 'case:write');
  const hasCases = me.features.includes('CASES');

  const paging = `page=${page}&limit=${LIMIT}`;
  const listPath = {
    day: `/hearings?from=${day}&to=${day}&${paging}`,
    upcoming: `/hearings?from=${shiftDay(today, 1)}&${paging}`,
    pending: `/hearings?pending=true&${paging}`,
    undated: `/cases?undated=true&${paging}`,
  };
  const showUndated = view === 'undated' && hasCases;
  const [hearings, undated, pendingCount, undatedCount] = await Promise.all([
    showUndated ? undefined : apiGet<HearingRow[]>(listPath[view === 'undated' ? 'day' : view]),
    showUndated ? apiGet<CaseRow[]>(listPath.undated) : undefined,
    apiGet<HearingRow[]>('/hearings?pending=true&limit=1'),
    hasCases ? apiGet<CaseRow[]>('/cases?undated=true&limit=1') : undefined,
  ]);
  const total = (hearings ?? undated)?.meta?.total ?? 0;

  const t = await getTranslations('hearings');
  const format = await getFormatter();
  const counts: Partial<Record<View, number>> = { pending: pendingCount.meta?.total, undated: undatedCount?.meta?.total };
  const label = { day: t('viewDay'), upcoming: t('viewUpcoming'), pending: t('viewPending'), undated: t('viewUndated') };
  const empty = { day: t('dayEmpty'), upcoming: t('upcomingEmpty'), pending: t('pendingEmpty'), undated: t('undatedEmpty') };

  return (
    <>
      <PageHeader title={t('title')} />
      <nav aria-label={t('viewLabel')} className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {VIEWS.filter((item) => item !== 'undated' || hasCases).map((item) => {
          const count = counts[item] ?? 0;
          return (
            <Link
              key={item}
              href={item === 'day' ? '/hearings' : `/hearings?view=${item}`}
              aria-current={item === view ? 'page' : undefined}
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-field bg-white px-4 font-medium hover:bg-green-tint aria-[current=page]:border-green aria-[current=page]:bg-green aria-[current=page]:text-white"
            >
              {label[item]}
              {count > 0 && (
                <span className="rounded-full bg-red-tint px-2 text-sm font-semibold text-red">{format.number(count)}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <Card title={view === 'day' ? format.dateTime(dayToDate(day), { dateStyle: 'full' }) : label[view]}>
        {view === 'day' && (
          <div className="mb-6">
            <DayPicker day={day} today={today} />
          </div>
        )}
        {total === 0 && <p className="text-muted">{empty[view]}</p>}
        {hearings && <HearingList hearings={hearings.data} today={today} canWrite={canWrite} showDate={view !== 'day'} />}
        {undated && (
          <CaseList cases={undated.data} today={today} action={canWrite ? (row) => <SetDateButton caseId={row.id} /> : undefined} />
        )}
      </Card>
      <Pagination path="/hearings" page={page} pages={Math.ceil(total / LIMIT)} query={view === 'day' ? { date: day } : { view }} />
    </>
  );
}
