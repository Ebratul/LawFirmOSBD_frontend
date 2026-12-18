import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Card, PageHeader } from '@/components/card';
import { Pagination } from '@/components/pagination';
import { TabLinks } from '@/components/tab-links';
import { lockedSection } from '@/features/shell/section-gate';
import { AddTaskButton } from '@/features/tasks/task-dialog';
import { TaskList } from '@/features/tasks/task-list';
import { loadTeam } from '@/features/team/load-team';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay, pageNumber } from '@/lib/format';
import type { Task } from '@/lib/types';

const LIMIT = 20;
const VIEWS = ['mine', 'all', 'overdue', 'done'] as const;
type View = (typeof VIEWS)[number];

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('tasks'))('title') };
}

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ view?: string; page?: string }> }) {
  const locked = await lockedSection('tasks');
  if (locked) return locked;

  const params = await searchParams;
  const me = await getMe();
  const view: View = VIEWS.find((item) => item === params.view) ?? 'mine';
  const page = pageNumber(params.page);
  const filter = { mine: `assigneeId=${me.user.id}`, all: '', overdue: 'overdue=true', done: 'status=DONE' };
  const [{ data, meta }, overdue, team, t] = await Promise.all([
    apiGet<Task[]>(`/tasks?${filter[view]}&page=${page}&limit=${LIMIT}`),
    apiGet<Task[]>('/tasks?overdue=true&limit=1'),
    loadTeam(),
    getTranslations('tasks'),
  ]);
  const canWrite = allows(me, 'task:write');
  const label = { mine: t('viewMine'), all: t('viewAll'), overdue: t('viewOverdue'), done: t('viewDone') };
  const empty = { mine: t('mineEmpty'), all: t('allEmpty'), overdue: t('overdueEmpty'), done: t('doneEmpty') };
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        action={canWrite && <AddTaskButton team={team} myId={me.user.id} othersPath={view === 'mine' ? '/tasks?view=all' : undefined} />}
      />
      <TabLinks
        label={t('viewLabel')}
        tabs={VIEWS.map((item) => ({
          href: item === 'mine' ? '/tasks' : `/tasks?view=${item}`,
          label: label[item],
          current: item === view,
          count: item === 'overdue' ? overdue.meta?.total : undefined,
        }))}
      />
      <Card title={label[view]}>
        {data.length === 0 && <p className="text-muted">{empty[view]}</p>}
        <TaskList tasks={data} today={dhakaDay(new Date())} canWrite={canWrite} team={team} />
      </Card>
      <Pagination path="/tasks" page={page} pages={Math.ceil((meta?.total ?? 0) / LIMIT)} query={{ view }} />
    </>
  );
}
