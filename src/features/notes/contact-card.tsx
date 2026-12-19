import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card } from '@/components/card';
import { linkClass } from '@/features/auth/auth-heading';
import { MessageList } from '@/features/messages/message-list';
import { SendSmsButton } from '@/features/messages/sms-dialog';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { dhakaDay } from '@/lib/format';
import type { BlankValues } from '@/lib/sms';
import type { ContactNote, SmsMessage, SmsTemplate } from '@/lib/types';
import { AddNoteButton } from './note-dialog';
import { NoteList } from './note-list';

const NOTES = 20;
const MESSAGES = 5;

interface ContactCardProps {
  client: { id: string; name: string; phone: string | null; smsAllowed: boolean };
  /** Left out on the page of the client. */
  legalCase?: { id: string } & Omit<BlankValues, 'name'>;
}

/** Calls, meetings and SMS with one client, or about one case. Nothing for a person who may not read them. */
export async function ContactCard({ client, legalCase }: ContactCardProps) {
  const me = await getMe();
  // A date that has passed stays the next one until somebody writes the result. No client should get it in an SMS.
  const date = legalCase?.date && legalCase.date >= dhakaDay(new Date()) ? legalCase.date : undefined;
  if (!me.features.includes('COMMUNICATION') || !allows(me, 'note:read')) return null;
  const link = legalCase ? { caseId: legalCase.id } : { clientId: client.id };
  const of = legalCase ? `caseId=${legalCase.id}` : `clientId=${client.id}`;
  const phone = client.smsAllowed && allows(me, 'sms:send') ? client.phone : null;
  const [notes, messages, templates] = await Promise.all([
    apiGet<ContactNote[]>(`/notes?${of}&limit=${NOTES}`),
    apiGet<SmsMessage[]>(`/messages?${of}&limit=${MESSAGES}`),
    phone ? apiGet<SmsTemplate[]>('/sms-templates') : undefined,
  ]);
  const t = await getTranslations('notes');
  return (
    <Card title={t('cardTitle')}>
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-3">
          {allows(me, 'note:write') && <AddNoteButton link={link} />}
          {phone && (
            <SendSmsButton
              link={link}
              client={{ name: client.name, phone }}
              firmName={me.firm.name}
              templates={templates?.data ?? []}
              values={{ case: legalCase?.case, date }}
            />
          )}
        </div>
        {notes.data.length === 0 ? <p className="text-muted">{t('empty')}</p> : <NoteList notes={notes.data} me={me} show={legalCase ? undefined : 'case'} />}
        {(notes.meta?.total ?? 0) > NOTES && (
          <Link href={`/communication?${new URLSearchParams({ view: 'notes', search: client.name })}`} className={linkClass}>
            {t('more')}
          </Link>
        )}
        {messages.data.length > 0 && (
          <div className="border-t border-line pt-4">
            <h3 className="mb-3 font-semibold">{t('lastSms')}</h3>
            <MessageList messages={messages.data} showOwner={false} />
          </div>
        )}
      </div>
    </Card>
  );
}
