import 'server-only';
import { apiGet } from '@/lib/api-server';
import type { CaseDetail, Client, Member } from '@/lib/types';

/** People who can be given a case: the active team, and whoever has it now even if they have left. */
export async function loadTeam(current?: CaseDetail['responsible']) {
  const { data } = await apiGet<Member[]>('/members');
  const team = data.filter((member) => member.status === 'ACTIVE').map(({ userId, name }) => ({ userId, name }));
  return current && !team.some((member) => member.userId === current.userId) ? [...team, current] : team;
}

export const loadClient = async (id: string) => (await apiGet<Client>(`/clients/${encodeURIComponent(id)}`)).data;
