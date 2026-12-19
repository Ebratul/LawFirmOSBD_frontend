import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { buttonClass } from '@/components/button';
import { Card, PageHeader } from '@/components/card';
import { Field } from '@/components/field';
import { Pagination } from '@/components/pagination';
import { TabLinks } from '@/components/tab-links';
import { MessageList } from '@/features/messages/message-list';
import { TemplateCard } from '@/features/messages/template-card';
import { NoteList } from '@/features/notes/note-list';
import { SettingsCard } from '@/features/reminders/settings-card';
import { TomorrowList } from '@/features/reminders/tomorrow-list';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { pageNumber } from '@/lib/format';
import type { ContactNote, Reminder, ReminderSettings, SmsMessage, SmsTemplate } from '@/lib/types';

const LIMIT = 20;
const PATH = '/communication';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('reminders'))('title') };
}

const pagesOf = (total = 0): number => Math.ceil(total / LIMIT);

async function TomorrowView({ page }: { page: number }) {
  const [settings, { data, meta }] = await Promise.all([
    apiGet<ReminderSettings>('/reminders/settings'),
    apiGet<Reminder[]>(`/reminders/tomorrow?page=${page}&limit=${LIMIT}`),
  ]);
  const t = await getTranslations('reminders');
  return (
    <>
      <SettingsCard {...settings.data} />
      <Card title={t('viewTomorrow')}>
        {data.length === 0 && <p className="text-muted">{t('tomorrowEmpty')}</p>}
        <TomorrowList reminders={data} />
      </Card>
      <Pagination path={PATH} page={page} pages={pagesOf(meta?.total)} />
    </>
  );
}

async function SentView({ page }: { page: number }) {
  const { data, meta } = await apiGet<SmsMessage[]>(`/messages?page=${page}&limit=${LIMIT}`);
  const t = await getTranslations('reminders');
  return (
    <>
      <Card>
        {data.length === 0 && <p className="text-muted">{t('sentEmpty')}</p>}
        <MessageList messages={data} />
      </Card>
      <Pagination path={PATH} page={page} pages={pagesOf(meta?.total)} query={{ view: 'sent' }} />
    </>
  );
}

async function NotesView({ page, search }: { page: number; search: string }) {
  const filters = { ...(search && { search }) };
  const { data, meta } = await apiGet<ContactNote[]>(`/notes?${new URLSearchParams({ ...filters, page: String(page), limit: String(LIMIT) })}`);
  const t = await getTranslations('notes');
  const tc = await getTranslations('common');
  return (
    <>
      <Card>
        <form className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <input type="hidden" name="view" value="notes" />
          <Field name="search" type="search" defaultValue={search} label={t('search')} />
          <button type="submit" className={buttonClass('secondary')}>
            <Search aria-hidden className="size-5" />
            {tc('search')}
          </button>
        </form>
      </Card>
      <Card>
        {data.length === 0 && <p className="text-muted">{search ? t('noMatch') : t('listEmpty')}</p>}
        <NoteList notes={data} me={await getMe()} show="client" />
      </Card>
      <Pagination path={PATH} page={page} pages={pagesOf(meta?.total)} query={{ view: 'notes', ...filters }} />
    </>
  );
}

interface Props {
  searchParams: Promise<{ view?: string; search?: string; page?: string }>;
}

export default async function CommunicationPage({ searchParams }: Props) {
  const me = await getMe();
  if (!allows(me, 'sms:read')) redirect('/dashboard');
  const locked = await lockedSection('communication');
  if (locked) return locked;

  const params = await searchParams;
  const page = pageNumber(params.page);
  const view = (['sent', 'notes', 'templates'] as const).find((item) => item === params.view);
  const t = await getTranslations('reminders');
  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <TabLinks
        label={t('viewLabel')}
        tabs={[
          { href: PATH, label: t('viewTomorrow'), current: !view },
          { href: `${PATH}?view=sent`, label: t('viewSent'), current: view === 'sent' },
          { href: `${PATH}?view=notes`, label: t('viewNotes'), current: view === 'notes' },
          { href: `${PATH}?view=templates`, label: t('viewTemplates'), current: view === 'templates' },
        ]}
      />
      {!view && <TomorrowView page={page} />}
      {view === 'sent' && <SentView page={page} />}
      {view === 'notes' && <NotesView page={page} search={String(params.search ?? '').trim().slice(0, 100)} />}
      {view === 'templates' && (
        <TemplateCard templates={(await apiGet<SmsTemplate[]>('/sms-templates')).data} canWrite={allows(me, 'template:write')} />
      )}
    </>
  );
}
