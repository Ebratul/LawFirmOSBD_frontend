import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/card';
import { CaseForm } from '@/features/cases/case-form';
import { getCaseText } from '@/features/cases/case-text';
import { ClientPicker } from '@/features/cases/client-picker';
import { loadClient } from '@/features/cases/load-form';
import { lockedSection } from '@/features/shell/section-gate';
import { loadTeam } from '@/features/team/load-team';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay } from '@/lib/format';
import type { CaseDetail } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('cases'))('editTitle') };
}

interface Props {
  params: Promise<{ caseId: string }>;
  /** `pick` opens the client list. `client` is the new choice, saved with the form. */
  searchParams: Promise<{ pick?: string; client?: string; search?: string }>;
}

export default async function EditCasePage({ params, searchParams }: Props) {
  const locked = await lockedSection('cases');
  if (locked) return locked;

  const { data } = await apiGet<CaseDetail>(`/cases/${encodeURIComponent((await params).caseId)}`);
  if (!allows(await getMe(), 'case:write') || data.status === 'CLOSED') redirect(`/cases/${data.id}`);

  const { pick, client, search } = await searchParams;
  const path = `/cases/${data.id}/edit`;
  const t = await getTranslations('cases');
  const text = await getCaseText();
  return (
    <>
      <PageHeader title={t('editTitle')} description={text.title(data)} />
      {pick ? (
        <ClientPicker path={path} search={String(search ?? '').trim().slice(0, 100)} />
      ) : (
        <CaseForm
          client={client ? await loadClient(String(client)) : data.client}
          pickPath={`${path}?pick=1`}
          team={await loadTeam()}
          today={dhakaDay(new Date())}
          value={data}
        />
      )}
    </>
  );
}
