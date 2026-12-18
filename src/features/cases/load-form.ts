import 'server-only';
import { apiGet } from '@/lib/api-server';
import type { Client } from '@/lib/types';

export const loadClient = async (id: string) => (await apiGet<Client>(`/clients/${encodeURIComponent(id)}`)).data;
