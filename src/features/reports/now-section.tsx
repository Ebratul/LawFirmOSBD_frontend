import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card } from '@/components/card';
import { linkClass } from '@/features/auth/auth-heading';
import { getCaseText } from '@/features/cases/case-text';
import { apiGet } from '@/lib/api-server';
import { TAKA } from '@/lib/format';
import type { Due, FeeTotals, OpenCases } from '@/lib/types';
import { CountList } from './count-list';

export async function OpenCasesCard() {
  const { data } = await apiGet<OpenCases>('/reports/open-cases');
  const t = await getTranslations('reports');
  const tk = await getTranslations('categories');
  const tl = await getTranslations('courtLevels');
  const format = await getFormatter();
  const number = (value: number) => format.number(value);
  return (
    <Card title={t('openCases')} action={<strong className="text-xl font-semibold">{number(data.total)}</strong>}>
      {data.total === 0 ? (
        <p className="text-muted">{t('noCases')}</p>
      ) : (
        <div className="grid gap-6 print:gap-3">
          <CountList
            title={t('byCategory')}
            rows={data.categories.map(({ category, count }) => ({ label: tk(category), value: number(count), href: `/cases?category=${category}` }))}
          />
          <CountList title={t('byCourt')} rows={data.courtLevels.map(({ courtLevel, count }) => ({ label: tl(courtLevel), value: number(count) }))} />
          <CountList title={t('byPerson')} rows={data.responsible.map(({ person, count }) => ({ label: person?.name ?? t('nobody'), value: number(count), alert: !person }))} />
        </div>
      )}
    </Card>
  );
}

export async function DuesCard() {
  const [{ data: totals }, { data: dues }] = await Promise.all([apiGet<FeeTotals>('/fees/totals'), apiGet<Due[]>('/fees/dues?limit=5')]);
  const t = await getTranslations('reports');
  const tf = await getTranslations('fees');
  const tc = await getTranslations('common');
  const text = await getCaseText();
  const format = await getFormatter();
  const taka = (poisha: number) => format.number(poisha / 100, TAKA);
  return (
    <Card title={tf('totalDue')} action={<strong className={`text-xl font-semibold ${totals.duePoisha > 0 ? 'text-red' : ''}`}>{taka(totals.duePoisha)}</strong>}>
      {dues.length === 0 ? (
        <p className="text-muted">{tf('duesEmpty')}</p>
      ) : (
        <>
          <h3 className="mb-2 font-semibold">{t('largestDues')}</h3>
          <ul className="divide-y divide-line">
            {dues.map((due) => (
              <li key={due.case?.id ?? due.client.id} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0 print:py-1.5">
                <Link href={due.case ? `/cases/${due.case.id}` : `/clients/${due.client.id}`} className={`${linkClass} min-w-0 break-words`}>
                  {due.case ? text.title(due.case) : due.client.name}
                </Link>
                <span className="shrink-0 font-semibold tabular-nums">{taka(due.duePoisha)}</span>
              </li>
            ))}
          </ul>
          <Link href="/fees" className={`${linkClass} mt-4 inline-block print:hidden`}>
            {tc('seeAll')}
          </Link>
        </>
      )}
    </Card>
  );
}
