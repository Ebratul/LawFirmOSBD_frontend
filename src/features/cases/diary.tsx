import { useTranslations } from 'next-intl';
import { DayLabel } from '@/features/hearings/day-label';
import { HearingActions } from '@/features/hearings/hearing-dialogs';
import { HearingStatus } from '@/features/hearings/hearing-status';
import type { Hearing } from '@/lib/types';

interface DiaryProps {
  caseId: string;
  hearings: Hearing[];
  today: string;
  canWrite: boolean;
}

/** Every date of the case, newest first. */
export function Diary({ caseId, hearings, today, canWrite }: DiaryProps) {
  const t = useTranslations('cases');
  if (hearings.length === 0) return <p className="text-muted">{t('diaryEmpty')}</p>;
  return (
    <ol className="ml-2 grid gap-6 border-l-2 border-line">
      {hearings.map((hearing) => (
        <li key={hearing.id} className="relative grid gap-2 pl-6 before:absolute before:top-1.5 before:-left-[7px] before:size-3 before:rounded-full before:border-2 before:border-white before:bg-green">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <DayLabel day={hearing.date} today={today} />
            <HearingStatus hearing={hearing} today={today} />
          </div>
          <p className="font-medium">{hearing.purpose}</p>
          {hearing.result && <p className="break-words whitespace-pre-line">{hearing.result}</p>}
          {canWrite && <HearingActions hearing={hearing} caseId={caseId} today={today} title={hearing.date} />}
        </li>
      ))}
    </ol>
  );
}
