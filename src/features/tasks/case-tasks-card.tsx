import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/card';
import { loadTeam } from '@/features/team/load-team';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay } from '@/lib/format';
import type { Task } from '@/lib/types';
import { AddTaskButton } from './task-dialog';
import { TaskList } from './task-list';

/** Waiting work of one case. Nothing when the firm does not have tasks. */
export async function CaseTasksCard({ caseId }: { caseId: string }) {
  const me = await getMe();
  if (!me.features.includes('TASKS')) return null;
  const [{ data }, team, t] = await Promise.all([
    apiGet<Task[]>(`/tasks?caseId=${caseId}&limit=50`),
    loadTeam(),
    getTranslations('tasks'),
  ]);
  const canWrite = allows(me, 'task:write');
  return (
    <Card title={t('title')} action={canWrite && <AddTaskButton caseId={caseId} team={team} myId={me.user.id} variant="secondary" />}>
      {data.length === 0 && <p className="text-muted">{t('caseEmpty')}</p>}
      <TaskList tasks={data} today={dhakaDay(new Date())} canWrite={canWrite} team={team} showCase={false} />
    </Card>
  );
}
