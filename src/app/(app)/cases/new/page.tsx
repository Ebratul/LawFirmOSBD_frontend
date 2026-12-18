import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/card';
import { CaseForm } from '@/features/cases/case-form';
import { ClientPicker } from '@/features/cases/client-picker';
import { loadClient } from '@/features/cases/load-form';
import { lockedSection } from '@/features/shell/section-gate';
import { loadTeam } from '@/features/team/load-team';
import { allows, getMe } from '@/lib/api-server';
import { dhakaDay } from '@/lib/format';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('cases'))('add') };
}

interface Props {
  searchParams: Promise<{ client?: string; search?: string }>;
}

export default async function NewCasePage({ searchParams }: Props) {
  const locked = (await lockedSection('cases')) ?? (await lockedSection('clients'));
  if (locked) return locked;
  if (!allows(await getMe(), 'case:write')) redirect('/cases');

  const { client, search } = await searchParams;
  const t = await getTranslations('cases');
  return (
    <>
      <PageHeader title={t('add')} />
      {client ? (
        <CaseForm client={await loadClient(String(client))} pickPath="/cases/new" team={await loadTeam()} today={dhakaDay(new Date())} />
      ) : (
        <ClientPicker path="/cases/new" search={String(search ?? '').trim().slice(0, 100)} />
      )}
    </>
  );
}
