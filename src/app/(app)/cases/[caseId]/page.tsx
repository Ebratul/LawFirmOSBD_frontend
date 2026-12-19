import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { DetailList, PhoneLink } from '@/components/detail-list';
import { Pagination } from '@/components/pagination';
import { Notice, StatusPill } from '@/components/status';
import { AppointmentsCard } from '@/features/appointments/appointments-card';
import { linkClass } from '@/features/auth/auth-heading';
import { getCaseText } from '@/features/cases/case-text';
import { CloseCaseButton, ReopenCaseButton } from '@/features/cases/close-case';
import { Diary } from '@/features/cases/diary';
import { DocumentsCard } from '@/features/documents/documents-card';
import { FeesCard } from '@/features/fees/fees-card';
import { SetDateButton } from '@/features/hearings/hearing-dialogs';
import { ContactCard } from '@/features/notes/contact-card';
import { lockedSection } from '@/features/shell/section-gate';
import { CaseTasksCard } from '@/features/tasks/case-tasks-card';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dayToDate, dhakaDay, formatPhone, pageNumber } from '@/lib/format';
import type { CaseDetail, Hearing } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('cases'))('title') };
}

interface Props {
  params: Promise<{ caseId: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function CasePage({ params, searchParams }: Props) {
  const locked = await lockedSection('cases');
  if (locked) return locked;

  const id = encodeURIComponent((await params).caseId);
  const page = pageNumber((await searchParams).page);
  const me = await getMe();
  const { data } = await apiGet<CaseDetail>(`/cases/${id}`);
  const diary = me.features.includes('HEARINGS')
    ? await apiGet<Hearing[]>(`/cases/${data.id}/hearings?page=${page}&limit=${LIMIT}`)
    : undefined;

  const t = await getTranslations('cases');
  const th = await getTranslations('hearings');
  const tc = await getTranslations('common');
  const tk = await getTranslations('categories');
  const tp = await getTranslations('partyRoles');
  const tl = await getTranslations('courtLevels');
  const to = await getTranslations('outcomes');
  const text = await getCaseText();
  const format = await getFormatter();
  const day = (value: string | null) => value && format.dateTime(dayToDate(value), { dateStyle: 'long' });

  const today = dhakaDay(new Date());
  const open = data.status === 'OPEN';
  const canWrite = open && allows(me, 'case:write');
  const canClose = allows(me, 'case:close');
  return (
    <>
      <PageHeader
        title={text.title(data)}
        description={`${text.reference(data)} · ${text.court(data)}`}
        action={<StatusPill tone={open ? 'success' : 'neutral'}>{t(data.status)}</StatusPill>}
      />
      {data.outcome && (
        <Notice tone="neutral">{t('closedNotice', { date: day(data.closedOn) ?? '', outcome: to(data.outcome) })}</Notice>
      )}
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-2">
        {diary && (
          <div className="grid gap-4 sm:gap-6">
            <Card title={t('diary')}>
              {open && !data.nextHearing && (
                <div className="mb-6 grid justify-items-start gap-3 rounded-control bg-red-tint p-4">
                  <StatusPill tone="danger">{t('noNextDate')}</StatusPill>
                  <p>{th('undatedText')}</p>
                  {canWrite && <SetDateButton caseId={data.id} />}
                </div>
              )}
              <Diary caseId={data.id} hearings={diary.data} today={today} canWrite={canWrite} />
            </Card>
            <Pagination path={`/cases/${data.id}`} page={page} pages={Math.ceil((diary.meta?.total ?? 0) / LIMIT)} />
            <DocumentsCard caseId={data.id} />
          </div>
        )}
        <div className="grid gap-4 sm:gap-6">
          <Card title={t('details')}>
            <DetailList
              items={[
                [
                  t('client'),
                  <>
                    {me.features.includes('CLIENTS') ? (
                      <Link href={`/clients/${data.client.id}`} className={linkClass}>
                        {data.client.name}
                      </Link>
                    ) : (
                      data.client.name
                    )}{' '}
                    ({tp(data.clientRole)})
                  </>,
                ],
                [
                  tc('call'),
                  data.client.phone && (
                    <>
                      <PhoneLink phone={data.client.phone} text={formatPhone(data.client.phone)} />
                      {data.client.contactName && ` (${data.client.contactName})`}
                    </>
                  ),
                ],
                [t('opposingParty'), data.opposingParty],
                [t('category'), tk(data.category)],
                [t('number'), text.reference(data)],
                [t('court'), text.court(data)],
                [t('courtLevel'), data.courtName && tl(data.courtLevel)],
                [t('lawSections'), data.lawSections],
                [t('filedOn'), day(data.filedOn)],
                [t('responsible'), data.responsible?.name],
                [t('note'), data.note],
                [t('closingNote'), data.closingNote],
              ]}
            />
            {(canWrite || canClose) && (
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
                {canWrite && (
                  <Link href={`/cases/${data.id}/edit`} className={buttonClass('secondary')}>
                    {tc('edit')}
                  </Link>
                )}
                {canClose && (open ? <CloseCaseButton caseId={data.id} today={today} /> : <ReopenCaseButton caseId={data.id} />)}
              </div>
            )}
          </Card>
          <ContactCard
            client={data.client}
            legalCase={{ id: data.id, case: data.number ? [data.number, data.year].filter(Boolean).join('/') : undefined, date: data.nextHearing?.date }}
          />
          <FeesCard caseId={data.id} client={{ id: data.client.id, name: data.client.name }} />
          {!diary && <DocumentsCard caseId={data.id} />}
          <CaseTasksCard caseId={data.id} />
          <AppointmentsCard caseId={data.id} />
        </div>
      </div>
    </>
  );
}
