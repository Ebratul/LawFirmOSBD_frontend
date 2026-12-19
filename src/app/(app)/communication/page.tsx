import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { Card, PageHeader } from '@/components/card';
import { Pagination } from '@/components/pagination';
import { TabLinks } from '@/components/tab-links';
import { SentList, TomorrowList } from '@/features/reminders/reminder-lists';
import { SettingsCard } from '@/features/reminders/settings-card';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { pageNumber } from '@/lib/format';
import type { Reminder, ReminderSettings, SmsMessage } from '@/lib/types';

const LIMIT = 20;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('reminders'))('title') };
}

interface Props {
  searchParams: Promise<{ view?: string; page?: string }>;
}

export default async function CommunicationPage({ searchParams }: Props) {
  if (!allows(await getMe(), 'sms:read')) redirect('/dashboard');
  const locked = await lockedSection('communication');
  if (locked) return locked;

  const params = await searchParams;
  const page = pageNumber(params.page);
  const showSent = params.view === 'sent';
  const paging = `page=${page}&limit=${LIMIT}`;
  const [settings, tomorrow, sent] = await Promise.all([
    apiGet<ReminderSettings>('/reminders/settings'),
    showSent ? undefined : apiGet<Reminder[]>(`/reminders/tomorrow?${paging}`),
    showSent ? apiGet<SmsMessage[]>(`/reminders/messages?${paging}`) : undefined,
  ]);
  const total = (tomorrow ?? sent)?.meta?.total ?? 0;
  const t = await getTranslations('reminders');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <SettingsCard {...settings.data} />
      <TabLinks
        label={t('viewLabel')}
        tabs={[
          { href: '/communication', label: t('viewTomorrow'), current: !showSent },
          { href: '/communication?view=sent', label: t('viewSent'), current: showSent },
        ]}
      />
      <Card>
        {total === 0 && <p className="text-muted">{showSent ? t('sentEmpty') : t('tomorrowEmpty')}</p>}
        {tomorrow && <TomorrowList reminders={tomorrow.data} />}
        {sent && <SentList messages={sent.data} />}
      </Card>
      <Pagination path="/communication" page={page} pages={Math.ceil(total / LIMIT)} query={showSent ? { view: 'sent' } : {}} />
    </>
  );
}
