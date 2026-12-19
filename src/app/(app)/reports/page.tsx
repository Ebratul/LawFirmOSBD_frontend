import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { PrintButton } from '@/components/print-button';
import { shiftMonth } from '@/features/calendar/month';
import { MonthSection } from '@/features/reports/month-section';
import { DuesCard, OpenCasesCard } from '@/features/reports/now-section';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dayToDate, dhakaDay, isDay } from '@/lib/format';
import type { MonthReport } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('reports'))('title') };
}

const href = (day: string): string => `/reports?month=${day.slice(0, 7)}`;

/** Prints without the menu and buttons: they have `print:hidden`. */
export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const me = await getMe();
  if (!allows(me, 'report:read')) redirect('/dashboard');
  const locked = await lockedSection('reports');
  if (locked) return locked;

  const today = dhakaDay(new Date());
  const thisMonth = `${today.slice(0, 7)}-01`;
  const asked = `${(await searchParams).month}-01`;
  // A month that has not started has nothing to report.
  const first = isDay(asked) && asked <= thisMonth ? asked : thisMonth;
  const { data } = await apiGet<MonthReport>(`/reports/month?month=${first.slice(0, 7)}`);
  const t = await getTranslations('reports');
  const tc = await getTranslations('calendar');
  const format = await getFormatter();
  const { work, money } = data.current;
  const iconLink = `${buttonClass('secondary')} px-3`;
  return (
    <>
      <div className="hidden border-b-2 border-green pb-2 print:block">
        <p className="text-xl font-semibold break-words">{me.firm.name}</p>
        <p className="text-sm text-muted">{t('printed', { date: format.dateTime(new Date(), { dateStyle: 'long' }) })}</p>
      </div>
      <div className="print:hidden">
        <PageHeader title={t('title')} description={t('description')} action={<PrintButton />} />
      </div>
      {!work && !money ? (
        <Card>
          <p className="text-muted">{t('nothing')}</p>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl">{format.dateTime(dayToDate(first), { month: 'long', year: 'numeric' })}</h2>
            <nav aria-label={t('monthLabel')} className="flex gap-2 print:hidden">
              <Link href={href(shiftMonth(first, -1))} scroll={false} aria-label={tc('previousMonth')} className={iconLink}>
                <ChevronLeft aria-hidden className="size-5" />
              </Link>
              {first < thisMonth && (
                <>
                  <Link href="/reports" scroll={false} className={`${buttonClass('secondary')} px-4`}>
                    {t('thisMonth')}
                  </Link>
                  <Link href={href(shiftMonth(first, 1))} scroll={false} aria-label={tc('nextMonth')} className={iconLink}>
                    <ChevronRight aria-hidden className="size-5" />
                  </Link>
                </>
              )}
            </nav>
          </div>
          <MonthSection {...data} />
          <h2 className="text-xl print:break-before-page">{t('nowTitle')}</h2>
          <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-2 print:grid-cols-2 print:gap-2">
            {work && <OpenCasesCard />}
            {money && <DuesCard />}
          </div>
        </>
      )}
    </>
  );
}
