import { useFormatter, useTranslations } from 'next-intl';
import Link from 'next/link';
import { dayToDate } from '@/lib/format';
import type { CalendarDay } from '@/lib/types';
import { KIND_KEYS, KINDS } from './kinds';

interface MonthGridProps {
  weeks: string[][];
  days: CalendarDay[];
  day: string;
  today: string;
  href: (day: string) => string;
}

/** A month as a table of links. Each link says its full date and contents to a screen reader. */
export function MonthGrid({ weeks, days, day, today, href }: MonthGridProps) {
  const t = useTranslations('calendar');
  const tc = useTranslations('common');
  const format = useFormatter();
  const byDate = new Map(days.map((item) => [item.date, item]));
  return (
    <table className="w-full table-fixed border-separate border-spacing-0.5 sm:border-spacing-1">
      <thead>
        <tr>
          {weeks[0]?.map((date) => (
            <th key={date} scope="col" className="pb-1 text-sm font-medium text-muted">
              {format.dateTime(dayToDate(date), { weekday: 'short' })}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]}>
            {week.map((date, index) => {
              const found = byDate.get(date);
              const kinds = KIND_KEYS.flatMap((kind) => (found?.[kind] ? [{ kind, count: found[kind] }] : []));
              const label = [
                format.dateTime(dayToDate(date), { dateStyle: 'full' }),
                ...(date === today ? [tc('today')] : []),
                ...kinds.map(({ kind, count }) => t(`${kind}Count`, { count })),
              ].join(', ');
              const inMonth = date.slice(0, 7) === day.slice(0, 7);
              return (
                <td key={date} className="p-0">
                  <Link
                    href={href(date)}
                    scroll={false}
                    aria-label={label}
                    aria-current={date === day ? 'date' : undefined}
                    className={`flex h-14 flex-col items-center gap-0.5 rounded-control border border-line p-1 hover:border-green aria-[current=date]:border-green aria-[current=date]:bg-green-tint aria-[current=date]:ring-1 aria-[current=date]:ring-green sm:h-20 sm:items-start sm:p-2 ${index >= 5 ? 'bg-canvas' : 'bg-white'}`}
                  >
                    <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1 text-sm ${date === today ? 'bg-green font-semibold text-white' : inMonth ? 'font-medium' : 'text-muted'}`}>
                      {format.dateTime(dayToDate(date), { day: 'numeric' })}
                    </span>
                    <span className="flex flex-wrap justify-center gap-x-1 sm:justify-start sm:gap-x-2">
                      {kinds.map(({ kind, count }) => {
                        const { icon: Icon, className } = KINDS[kind];
                        return (
                          <span key={kind} className={`flex items-center gap-0.5 text-sm font-semibold ${className}`}>
                            <Icon className="size-3 sm:size-4" />
                            <span className="hidden sm:inline">{format.number(count)}</span>
                          </span>
                        );
                      })}
                    </span>
                  </Link>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
