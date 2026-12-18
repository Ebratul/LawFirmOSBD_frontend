import { CalendarCheck, CalendarDays, Wallet } from 'lucide-react';
import { getFormatter, getTranslations } from 'next-intl/server';
import { StatCard } from '@/components/stat-card';
import { apiGet } from '@/lib/api-server';
import { TAKA, dhakaDay } from '@/lib/format';
import type { FeeTotals } from '@/lib/types';

/** The money of the whole chamber. Only for a person with `fee:read`. */
export async function MoneyStats() {
  const { data } = await apiGet<FeeTotals>('/fees/totals');
  const t = await getTranslations('fees');
  const format = await getFormatter();
  const taka = (poisha: number) => format.number(poisha / 100, TAKA);
  const today = dhakaDay(new Date());
  const received = (from: string) => `/fees?view=payments&from=${from}&to=${today}`;
  return (
    <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
      <StatCard wide icon={Wallet} label={t('totalDue')} value={taka(data.duePoisha)} href="/fees" alert={data.duePoisha > 0} />
      <StatCard wide icon={CalendarCheck} label={t('paidToday')} value={taka(data.paidTodayPoisha)} href={received(today)} />
      <StatCard wide icon={CalendarDays} label={t('paidThisMonth')} value={taka(data.paidThisMonthPoisha)} href={received(`${today.slice(0, 8)}01`)} />
    </div>
  );
}
