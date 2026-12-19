import { Monitor, Smartphone } from 'lucide-react';
import { getFormatter, getTranslations } from 'next-intl/server';
import { Card } from '@/components/card';
import { StatusPill } from '@/components/status';
import { apiGet } from '@/lib/api-server';
import { deviceName } from '@/lib/device-name';
import type { Session } from '@/lib/types';
import { EndSession } from './end-session';

/** Where this person is signed in, so that a lost phone or a shared computer can be signed out. */
export async function DevicesCard() {
  const { data: sessions } = await apiGet<Session[]>('/auth/sessions');
  const t = await getTranslations('settings');
  const format = await getFormatter();
  const when = (time: string) => format.dateTime(new Date(time), { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <Card title={t('devices')} action={sessions.length > 1 && <EndSession />}>
      <p className="mb-4 text-sm text-muted">{t('devicesText')}</p>
      <ul className="divide-y divide-line">
        {sessions.map((session) => {
          const { name = t('unknownDevice'), mobile } = deviceName(session.userAgent);
          const Icon = mobile ? Smartphone : Monitor;
          return (
            <li key={session.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
              <div className="flex min-w-0 items-start gap-3">
                <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-green" />
                <div className="min-w-0">
                  <p className="font-semibold">{name}</p>
                  <p className="text-sm text-muted">{t('signedInAt', { time: when(session.createdAt) })}</p>
                  {!session.current && <p className="text-sm text-muted">{t('seenAt', { time: when(session.seenAt) })}</p>}
                </div>
              </div>
              {session.current ? <StatusPill tone="success">{t('thisDevice')}</StatusPill> : <EndSession device={{ id: session.id, name }} />}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
