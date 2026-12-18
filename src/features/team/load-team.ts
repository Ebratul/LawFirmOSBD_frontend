import 'server-only';
import { apiGet } from '@/lib/api-server';
import type { Member, Person } from '@/lib/types';

/** People who can be given work. */
export async function loadTeam(): Promise<Person[]> {
  const { data } = await apiGet<Member[]>('/members');
  return data.filter((member) => member.status === 'ACTIVE').map(({ userId, name }) => ({ userId, name }));
}
