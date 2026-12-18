import { shiftDay } from '@/lib/format';

const firstOf = (day: string): string => `${day.slice(0, 7)}-01`;

/** The first day of another month, for example -1 for the month before. */
export function shiftMonth(day: string, months: number): string {
  const first = new Date(firstOf(day));
  first.setUTCMonth(first.getUTCMonth() + months);
  return first.toISOString().slice(0, 10);
}

/** The weeks that show the month of a day, from Sunday to Saturday, filled up with days of the months around it. */
export function weeksOf(day: string): string[][] {
  const first = firstOf(day);
  const start = shiftDay(first, -new Date(first).getUTCDay());
  const next = shiftMonth(day, 1);
  const weeks: string[][] = [];
  for (let sunday = start; sunday < next; sunday = shiftDay(sunday, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, index) => shiftDay(sunday, index)));
  }
  return weeks;
}
