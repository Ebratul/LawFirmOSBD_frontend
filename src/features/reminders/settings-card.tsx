import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/card';
import { Notice, StatusPill } from '@/components/status';
import { allows, getMe } from '@/lib/api-server';
import type { ReminderSettings } from '@/lib/types';
import { ReminderSwitch } from './reminder-switch';

/** The switch, what a client will read, and how many SMS are left. */
export async function SettingsCard({ enabled, sms, sample, sampleParts }: ReminderSettings) {
  const me = await getMe();
  const t = await getTranslations('reminders');
  const tc = await getTranslations('common');
  const { used, limit } = sms;
  const runningOut = sms.enabled && limit !== null && limit - used < sampleParts;
  return (
    <Card>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div>
            <h2>{t('switch')}</h2>
            <p className="text-sm text-muted">{t('when')}</p>
          </div>
          {allows(me, 'firm:manage') ? (
            <ReminderSwitch label={t('switch')} enabled={enabled} />
          ) : (
            <StatusPill tone={enabled ? 'success' : 'neutral'}>{enabled ? tc('on') : tc('off')}</StatusPill>
          )}
        </div>
        {!allows(me, 'firm:manage') && <p className="text-sm text-muted">{t('ownerOnly')}</p>}
        {!sms.enabled && <Notice tone="danger">{t('smsLocked')}</Notice>}
        {runningOut && <Notice tone="danger">{t('limitReached')}</Notice>}
        <div className="grid gap-4 border-t border-line pt-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-1">
            <h3 className="font-semibold">{t('sample')}</h3>
            <p className="rounded-control bg-green-tint px-3 py-2.5 break-words" lang="bn">
              {sample}
            </p>
            <p className="text-sm text-muted">{t('privacy')}</p>
          </div>
          <div className="grid content-start gap-1">
            <h3 className="font-semibold">{t('usage')}</h3>
            <p className="text-lg">{limit === null ? t('usageNoLimit', { used }) : t('usageValue', { used, limit })}</p>
            <p className="text-sm text-muted">{t('parts', { count: sampleParts })}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
