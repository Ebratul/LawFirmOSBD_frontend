'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Dialog } from '@/components/dialog';
import { Field } from '@/components/field';
import { Notice } from '@/components/status';
import { Switch } from '@/components/switch';
import { apiSend } from '@/lib/api-client';
import { dhakaDay, text } from '@/lib/format';
import type { AdminFirm, FeatureAccess } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

type Override = AdminFirm['overrides'][number];

interface DetailsProps {
  firmId: string;
  feature: FeatureAccess;
  override: Override | undefined;
  today: string;
  onClose: () => void;
}

function Details({ firmId, feature, override, today, onClose }: DetailsProps) {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const tf = useTranslations('features');
  const router = useRouter();
  const [enabled, setEnabled] = useState(override?.enabled ?? feature.enabled);
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const limit = text(form, 'limit').trim();
    const body = {
      enabled,
      limit: limit === '' ? null : Number(limit),
      expiresOn: text(form, 'expiresOn') || null,
      reason: text(form, 'reason'),
    };
    if (!(await submit(() => apiSend('PUT', `/admin/firms/${firmId}/features/${feature.key}`, body)))) return;
    router.refresh();
    onClose();
  }

  return (
    <Dialog title={tf(feature.key)} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {message && <Notice tone="danger">{message}</Notice>}
        <div className="flex items-center justify-between gap-4">
          <span className="font-medium">{t('allow')}</span>
          <Switch label={t('allow')} checked={enabled} onChange={setEnabled} />
        </div>
        {feature.kind !== 'SWITCH' && enabled && (
          <Field name="limit" type="number" min={0} step={1} inputMode="numeric" defaultValue={feature.limit ?? ''} label={t('limit')} hint={t('limitHint')} error={invalid('limit') && t('limitError')} />
        )}
        <Field name="expiresOn" type="date" min={today} defaultValue={override?.expiresAt ? dhakaDay(new Date(override.expiresAt)) : ''} label={t('expiresOn')} error={invalid('expiresOn') && t('periodEndError')} />
        <Field name="reason" maxLength={200} defaultValue={override?.reason} label={t('reason')} />
        <Button type="submit" pending={pending}>
          {tc('save')}
        </Button>
      </form>
    </Dialog>
  );
}

interface FeatureControlProps {
  firmId: string;
  features: FeatureAccess[];
  overrides: Override[];
  today: string;
}

export function FeatureControl({ firmId, features, overrides, today }: FeatureControlProps) {
  const t = useTranslations('admin');
  const ts = useTranslations('subscription');
  const tc = useTranslations('common');
  const tf = useTranslations('features');
  const format = useFormatter();
  const router = useRouter();
  const [editing, setEditing] = useState<FeatureAccess>();
  const { submit, pending, message } = useSubmit();

  const change = async (method: 'PUT' | 'DELETE', key: string, body?: object) => {
    if (await submit(() => apiSend(method, `/admin/firms/${firmId}/features/${key}`, body))) router.refresh();
  };

  return (
    <Card title={t('featuresTitle')}>
      <p className="mb-4 text-muted">{t('featuresText')}</p>
      {message && <Notice tone="danger">{message}</Notice>}
      <ul className="divide-y divide-line">
        {features.map((feature) => {
          const { key, kind, enabled, limit, used, source } = feature;
          const name = tf(key);
          const override = overrides.find((item) => item.featureKey === key);
          const note = {
            PLAN: t('fromPlan'),
            SWITCHED_OFF: t('switchedOff'),
            OVERRIDE: override?.expiresAt
              ? t('overriddenUntil', { date: format.dateTime(new Date(override.expiresAt), { dateStyle: 'medium' }) })
              : t('overridden'),
          }[source];
          return (
            <li key={key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3 last:pb-0 md:grid-cols-[minmax(0,1fr)_200px_260px]">
              <div className="max-md:col-span-2">
                <p className="font-medium">{name}</p>
                <p className={`text-sm ${source === 'OVERRIDE' ? 'font-medium text-gold-text' : 'text-muted'}`}>
                  {note}
                  {source === 'OVERRIDE' && override?.reason && ` · ${override.reason}`}
                </p>
              </div>
              {kind === 'SWITCH' ? (
                <div>
                  <Switch label={name} checked={enabled} disabled={pending || source === 'SWITCHED_OFF'} onChange={(checked) => void change('PUT', key, { enabled: checked })} />
                </div>
              ) : (
                <p>
                  {!enabled ? tc('off') : limit === null ? ts('usedNoLimit', { used: used ?? 0 }) : ts('usedOf', { used: used ?? 0, limit })}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                {override && (
                  <Button variant="secondary" className="px-3" disabled={pending} aria-label={t('resetLabel', { feature: name })} onClick={() => void change('DELETE', key)}>
                    {t('resetToPlan')}
                  </Button>
                )}
                <Button variant="secondary" className="px-3" aria-label={t('detailsLabel', { feature: name })} onClick={() => setEditing(feature)}>
                  {t('details')}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {editing && (
        <Details firmId={firmId} feature={editing} override={overrides.find((item) => item.featureKey === editing.key)} today={today} onClose={() => setEditing(undefined)} />
      )}
    </Card>
  );
}
