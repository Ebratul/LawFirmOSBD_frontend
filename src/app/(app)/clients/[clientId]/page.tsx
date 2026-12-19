import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { DetailList, PhoneLink } from '@/components/detail-list';
import { Pagination } from '@/components/pagination';
import { StatusPill } from '@/components/status';
import { AppointmentsCard } from '@/features/appointments/appointments-card';
import { CaseList } from '@/features/cases/case-list';
import { ArchiveButton } from '@/features/clients/archive-button';
import { EditClientButton } from '@/features/clients/client-dialog';
import { DocumentsCard } from '@/features/documents/documents-card';
import { FeesCard } from '@/features/fees/fees-card';
import { ContactCard } from '@/features/notes/contact-card';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay, formatPhone, pageNumber } from '@/lib/format';
import type { CaseRow, Client } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('clients'))('title') };
}

interface Props {
  params: Promise<{ clientId: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function ClientPage({ params, searchParams }: Props) {
  const locked = await lockedSection('clients');
  if (locked) return locked;

  const id = encodeURIComponent((await params).clientId);
  const page = pageNumber((await searchParams).page);
  const me = await getMe();
  const { data: client } = await apiGet<Client>(`/clients/${id}`);
  const cases = me.features.includes('CASES')
    ? await apiGet<CaseRow[]>(`/cases?clientId=${client.id}&page=${page}&limit=${LIMIT}`)
    : undefined;
  const canWrite = allows(me, 'client:write');
  const t = await getTranslations('clients');
  return (
    <>
      <PageHeader title={client.name} description={t(client.type)} action={client.archivedAt && <StatusPill tone="neutral">{t('archived')}</StatusPill>} />
      <Card title={t('details')}>
        <DetailList
          items={[
            [t('phone'), client.phone && <PhoneLink phone={client.phone} text={formatPhone(client.phone)} />],
            [t('sms'), client.phone && !client.smsAllowed && t('smsRefused')],
            [t('contactName'), client.contactName],
            [t('address'), client.address],
            [t('note'), client.note],
          ]}
        />
        {canWrite && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <EditClientButton client={client} />
            <ArchiveButton client={client} />
          </div>
        )}
      </Card>
      <ContactCard client={client} />
      <AppointmentsCard clientId={client.id} canAdd={!client.archivedAt} />
      {cases && (
        <Card
          title={t('casesTitle')}
          action={
            allows(me, 'case:write') &&
            !client.archivedAt && (
              <Link href={`/cases/new?client=${client.id}`} className={buttonClass()}>
                <Plus aria-hidden className="size-5" />
                {t('addCase')}
              </Link>
            )
          }
        >
          {cases.data.length === 0 && <p className="text-muted">{t('noCasesYet')}</p>}
          <CaseList cases={cases.data} today={dhakaDay(new Date())} />
        </Card>
      )}
      <FeesCard client={{ id: client.id, name: client.name }} canAdd={!client.archivedAt} />
      <DocumentsCard clientId={client.id} canAdd={!client.archivedAt} />
      {cases && <Pagination path={`/clients/${client.id}`} page={page} pages={Math.ceil((cases.meta?.total ?? 0) / LIMIT)} />}
    </>
  );
}
