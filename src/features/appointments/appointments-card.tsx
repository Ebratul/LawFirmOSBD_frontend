import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/card';
import { loadTeam } from '@/features/team/load-team';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay } from '@/lib/format';
import type { Appointment } from '@/lib/types';
import { AddAppointmentButton } from './appointment-dialog';
import { AppointmentList } from './appointment-list';

interface AppointmentsCardProps {
  clientId?: string;
  caseId?: string;
  /** Off for an archived client. */
  canAdd?: boolean;
}

/** The coming appointments of one client or case. Nothing when the firm does not have the calendar. */
export async function AppointmentsCard({ canAdd = true, ...links }: AppointmentsCardProps) {
  const me = await getMe();
  if (!me.features.includes('CALENDAR')) return null;
  const today = dhakaDay(new Date());
  const [{ data }, team, t] = await Promise.all([
    apiGet<Appointment[]>(`/appointments?${new URLSearchParams({ ...links, from: today, limit: '20' })}`),
    loadTeam(),
    getTranslations('appointments'),
  ]);
  const canWrite = allows(me, 'calendar:write');
  return (
    <Card title={t('comingTitle')} action={canWrite && canAdd && <AddAppointmentButton {...links} team={team} myId={me.user.id} variant="secondary" />}>
      {data.length === 0 && <p className="text-muted">{t('comingEmpty')}</p>}
      <AppointmentList appointments={data} today={today} canWrite={canWrite} team={team} />
    </Card>
  );
}
