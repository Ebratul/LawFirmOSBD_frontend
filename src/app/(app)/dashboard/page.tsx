import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card, PageHeader } from '@/components/card';
import { StatusPill } from '@/components/status';
import { ActivityList } from '@/features/activity/activity-list';
import { linkClass } from '@/features/auth/auth-heading';
import { allows, apiGet, getMe } from '@/lib/api-server';
import type { Activity, Member } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('nav'))('dashboard') };
}

async function OwnerCards({ team }: { team: Member[] }) {
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const { data: activity } = await apiGet<Activity[]>('/activity?limit=5');
  const invited = team.length > 1;
  return (
    <>
      <Card title={t('setupTitle')}>
        <ol className="divide-y divide-line">
          <li className="flex items-center justify-between gap-4 py-4 first:pt-0">
            <p className="font-medium">{t('stepAccount')}</p>
            <StatusPill tone="success">{t('done')}</StatusPill>
          </li>
          <li className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="font-medium">{invited ? t('stepTeamDone', { count: team.length }) : t('stepTeam')}</p>
              {!invited && <p className="text-sm text-muted">{t('stepTeamText')}</p>}
              <Link href="/team" className={linkClass}>
                {t('stepTeamAction')}
              </Link>
            </div>
            <StatusPill tone={invited ? 'success' : 'pending'}>{invited ? t('done') : t('todo')}</StatusPill>
          </li>
          <li className="flex items-center justify-between gap-4 py-4 last:pb-0">
            <div>
              <p className="font-medium">{t('stepCase')}</p>
              <p className="text-sm text-muted">{t('stepCaseText')}</p>
            </div>
            <StatusPill tone="pending">{t('soon')}</StatusPill>
          </li>
        </ol>
      </Card>
      <Card title={t('activityTitle')} action={<Link href="/activity" className={linkClass}>{tc('seeAll')}</Link>}>
        <ActivityList items={activity} />
      </Card>
    </>
  );
}

export default async function DashboardPage() {
  const me = await getMe();
  const t = await getTranslations('dashboard');
  const tr = await getTranslations('roles');
  const format = await getFormatter();
  const { data: members } = await apiGet<Member[]>('/members');
  const team = members.filter((member) => member.status === 'ACTIVE');
  return (
    <>
      <PageHeader title={t('title')} description={format.dateTime(new Date(), { dateStyle: 'full' })} />
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        {allows(me, 'activity:read') ? (
          <OwnerCards team={team} />
        ) : (
          <>
            <Card title={t('title')}>
              <p className="text-muted">{t('empty')}</p>
            </Card>
            <Card title={t('teamTitle')}>
              <ul className="divide-y divide-line">
                {team.map((member) => (
                  <li key={member.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-muted">{tr(member.role)}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
