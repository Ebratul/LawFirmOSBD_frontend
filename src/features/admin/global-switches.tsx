'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Dialog } from '@/components/dialog';
import { Notice } from '@/components/status';
import { Switch } from '@/components/switch';
import { apiSend } from '@/lib/api-client';
import type { Feature, FeatureKey } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

export function GlobalSwitches({ features }: { features: Feature[] }) {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const tf = useTranslations('features');
  const router = useRouter();
  const [confirming, setConfirming] = useState<FeatureKey>();
  const { submit, pending, message } = useSubmit();

  async function set(key: FeatureKey, isActive: boolean) {
    if (!(await submit(() => apiSend('PATCH', `/admin/features/${key}`, { isActive })))) return;
    router.refresh();
    setConfirming(undefined);
  }

  return (
    <Card>
      {message && <Notice tone="danger">{message}</Notice>}
      <ul className="divide-y divide-line">
        {features.map(({ key, isActive }) => (
          <li key={key} className="flex min-h-14 items-center justify-between gap-4">
            <span className="font-medium">{tf(key)}</span>
            <Switch label={tf(key)} checked={isActive} disabled={pending} onChange={(checked) => (checked ? void set(key, true) : setConfirming(key))} />
          </li>
        ))}
      </ul>
      {confirming && (
        <Dialog title={t('globalOff')} onClose={() => setConfirming(undefined)}>
          <p>{t('globalConfirm', { feature: tf(confirming) })}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setConfirming(undefined)}>
              {tc('cancel')}
            </Button>
            <Button variant="danger" pending={pending} onClick={() => void set(confirming, false)}>
              {t('globalOff')}
            </Button>
          </div>
        </Dialog>
      )}
    </Card>
  );
}
