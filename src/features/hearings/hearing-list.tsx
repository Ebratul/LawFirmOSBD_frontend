import Link from 'next/link';
import { useCaseText } from '@/features/cases/case-text';
import type { HearingRow } from '@/lib/types';
import { DayLabel } from './day-label';
import { HearingActions } from './hearing-dialogs';
import { HearingStatus } from './hearing-status';

interface HearingListProps {
  hearings: HearingRow[];
  today: string;
  canWrite: boolean;
  /** Off in a list where every row has the same date. */
  showDate?: boolean;
}

export function HearingList({ hearings, today, canWrite, showDate = true }: HearingListProps) {
  const text = useCaseText();
  return (
    <ul className="@container divide-y divide-line">
      {hearings.map((hearing) => {
        const title = text.title(hearing.case);
        return (
          <li key={hearing.id} className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-center">
            <div className="grid min-w-0 gap-1">
              {showDate && <DayLabel day={hearing.date} today={today} />}
              <Link href={`/cases/${hearing.case.id}`} className="font-semibold text-green hover:underline">
                {title}
              </Link>
              <p className="text-sm text-muted">
                {text.reference(hearing.case)} · {text.court(hearing.case)}
              </p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-medium">{hearing.purpose}</span>
                <HearingStatus hearing={hearing} today={today} />
                {hearing.case.responsible && <span className="text-sm text-muted">{hearing.case.responsible.name}</span>}
              </p>
              {hearing.result && <p className="line-clamp-2 text-sm break-words">{hearing.result}</p>}
            </div>
            {canWrite && hearing.status === 'SCHEDULED' && (
              <HearingActions hearing={hearing} caseId={hearing.case.id} today={today} title={title} />
            )}
          </li>
        );
      })}
    </ul>
  );
}
