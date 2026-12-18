import { useFormatter, useTranslations } from 'next-intl';
import Link from 'next/link';
import { StatusPill } from '@/components/status';
import { useCaseText } from '@/features/cases/case-text';
import { DayLabel } from '@/features/hearings/day-label';
import type { Person, Task } from '@/lib/types';
import { TaskActions } from './task-dialog';

interface TaskListProps {
  tasks: Task[];
  today: string;
  canWrite: boolean;
  team: Person[];
  /** Off on the page of the case itself. */
  showCase?: boolean;
  /** Off in a list where every row has the same date. */
  showDate?: boolean;
}

export function TaskList({ tasks, today, canWrite, team, showCase = true, showDate = true }: TaskListProps) {
  const t = useTranslations('tasks');
  const tc = useTranslations('cases');
  const text = useCaseText();
  const format = useFormatter();
  return (
    <ul className="@container divide-y divide-line">
      {tasks.map((task) => {
        const waiting = task.status === 'TODO';
        return (
          <li key={task.id} className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-center">
            <div className="grid min-w-0 gap-1">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="min-w-0 font-semibold break-words">{task.title}</span>
                {waiting && task.dueOn && task.dueOn < today && <StatusPill tone="danger">{t('overdue')}</StatusPill>}
                {waiting && task.urgent && <StatusPill tone="pending">{t('urgent')}</StatusPill>}
              </p>
              {showDate && waiting && task.dueOn && <DayLabel day={task.dueOn} today={today} />}
              {task.finishedAt && (
                <p className="text-sm text-muted">{t('finishedOn', { date: format.dateTime(new Date(task.finishedAt), { dateStyle: 'medium' }) })}</p>
              )}
              {showCase && task.case && (
                <Link href={`/cases/${task.case.id}`} className="text-sm font-medium text-green hover:underline">
                  {text.title(task.case)}
                </Link>
              )}
              <p className="text-sm text-muted">{task.assignee?.name ?? tc('nobody')}</p>
              {task.note && <p className="line-clamp-2 text-sm break-words">{task.note}</p>}
            </div>
            {canWrite && <TaskActions task={task} team={team} />}
          </li>
        );
      })}
    </ul>
  );
}
