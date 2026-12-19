import { CircleCheck, Gavel, Scale, Wallet } from 'lucide-react';
import { getFormatter, getTranslations } from 'next-intl/server';
import { Card } from '@/components/card';
import { StatCard } from '@/components/stat-card';
import { TAKA } from '@/lib/format';
import type { MonthReport, MonthSummary } from '@/lib/types';
import { CountList } from './count-list';

const hearingsDone = ({ work }: MonthSummary): number => (work?.hearings?.held ?? 0) + (work?.hearings?.adjourned ?? 0);

/** Four numbers of the month, each with the month before. */
async function Headline({ current, previous }: MonthReport) {
  const t = await getTranslations('reports');
  const format = await getFormatter();
  const number = (value: number) => format.number(value);
  const taka = (poisha: number) => format.number(poisha / 100, TAKA);
  const before = (value: string) => t('lastMonth', { value });
  return (
    <div className="grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-4 print:grid-cols-2 print:gap-2">
      {current.work?.hearings && (
        <StatCard wide icon={Gavel} label={t('hearingsDone')} value={number(hearingsDone(current))} note={before(number(hearingsDone(previous)))} />
      )}
      {current.work && (
        <>
          <StatCard wide icon={Scale} label={t('casesAdded')} value={number(current.work.casesAdded)} note={before(number(previous.work?.casesAdded ?? 0))} />
          <StatCard wide icon={CircleCheck} label={t('casesClosed')} value={number(current.work.casesClosed)} note={before(number(previous.work?.casesClosed ?? 0))} />
        </>
      )}
      {current.money && (
        <StatCard wide icon={Wallet} label={t('received')} value={taka(current.money.receivedPoisha)} note={before(taka(previous.money?.receivedPoisha ?? 0))} />
      )}
    </div>
  );
}

async function HearingsCard({ hearings }: { hearings: NonNullable<NonNullable<MonthSummary['work']>['hearings']> }) {
  const t = await getTranslations('reports');
  const format = await getFormatter();
  const { held, adjourned, noResult, upcoming } = hearings;
  const rows = [
    { label: t('HELD'), value: held },
    { label: t('ADJOURNED'), value: adjourned },
    { label: t('noResult'), value: noResult, alert: noResult > 0, ...(noResult > 0 && { href: '/hearings?view=pending' }) },
    { label: t('upcoming'), value: upcoming },
  ];
  return (
    <Card title={t('hearingsTitle')}>
      {held + adjourned + noResult + upcoming === 0 ? (
        <p className="text-muted">{t('noHearings')}</p>
      ) : (
        <CountList rows={rows.map((row) => ({ ...row, value: format.number(row.value) }))} />
      )}
    </Card>
  );
}

async function CasesCard({ work }: { work: NonNullable<MonthSummary['work']> }) {
  const t = await getTranslations('reports');
  const to = await getTranslations('outcomes');
  const format = await getFormatter();
  return (
    <Card title={t('casesTitle')}>
      <div className="grid gap-6 print:gap-3">
        <div>
          <CountList
            rows={[
              { label: t('clientsAdded'), value: format.number(work.clientsAdded) },
              { label: t('casesAdded'), value: format.number(work.casesAdded) },
            ]}
          />
          <p className="mt-2 text-sm text-muted">{t('addedHint')}</p>
        </div>
        {work.outcomes.length > 0 && (
          <CountList title={t('casesClosed')} rows={work.outcomes.map(({ outcome, count }) => ({ label: to(outcome), value: format.number(count) }))} />
        )}
      </div>
    </Card>
  );
}

async function MoneyCards({ money }: { money: NonNullable<MonthSummary['money']> }) {
  const t = await getTranslations('reports');
  const tm = await getTranslations('paymentMethods');
  const format = await getFormatter();
  const taka = (poisha: number) => format.number(poisha / 100, TAKA);
  const sum = ({ count, amountPoisha }: { count: number; amountPoisha: number }) => ({ value: taka(amountPoisha), note: t('times', { count }) });
  return (
    <>
      <Card title={t('methodsTitle')}>
        {money.methods.length === 0 && <p className="text-muted">{t('noMoney')}</p>}
        <CountList rows={money.methods.map((row) => ({ label: tm(row.method), ...sum(row) }))} />
        <div className="mt-4 border-t border-line pt-4 print:mt-2 print:pt-2">
          <CountList rows={[{ label: t('agreed'), value: taka(money.agreedPoisha) }]} />
        </div>
      </Card>
      <Card title={t('receiversTitle')}>
        {money.receivers.length === 0 && <p className="text-muted">{t('noMoney')}</p>}
        <CountList rows={money.receivers.map((row) => ({ label: row.person.name, ...sum(row) }))} />
      </Card>
    </>
  );
}

export function MonthSection({ current, previous }: MonthReport) {
  return (
    <>
      <Headline current={current} previous={previous} />
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-2 print:grid-cols-2 print:gap-2">
        {current.work?.hearings && <HearingsCard hearings={current.work.hearings} />}
        {current.work && <CasesCard work={current.work} />}
        {current.money && <MoneyCards money={current.money} />}
      </div>
    </>
  );
}
