import { useTranslations } from 'next-intl';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { StatusPill } from '@/components/status';
import { DayLabel } from '@/features/hearings/day-label';
import type { CaseRow } from '@/lib/types';
import { useCaseText } from './case-text';

interface CaseListProps {
  cases: CaseRow[];
  today: string;
  /** Shown at the end of each row, such as a button. */
  action?: (row: CaseRow) => ReactNode;
}

export function CaseList({ cases, today, action }: CaseListProps) {
  const t = useTranslations('cases');
  const text = useCaseText();
  return (
    <ul className="divide-y divide-line">
      {cases.map((row) => (
        <li key={row.id} className="relative grid items-center gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_220px_auto]">
          <div className="min-w-0">
            <Link href={`/cases/${row.id}`} className="font-semibold text-green after:absolute after:inset-0 hover:underline">
              {text.title(row)}
            </Link>
            <p className="text-sm text-muted">{text.reference(row)}</p>
            <p className="text-sm text-muted">{text.court(row)}</p>
          </div>
          <div>
            {row.status === 'CLOSED' ? (
              <StatusPill tone="neutral">{t('CLOSED')}</StatusPill>
            ) : row.nextHearing ? (
              <>
                <DayLabel day={row.nextHearing.date} today={today} />
                <p className="text-sm text-muted">{row.nextHearing.purpose}</p>
              </>
            ) : (
              <StatusPill tone="danger">{t('noNextDate')}</StatusPill>
            )}
          </div>
          {action && <div className="relative">{action(row)}</div>}
        </li>
      ))}
    </ul>
  );
}
