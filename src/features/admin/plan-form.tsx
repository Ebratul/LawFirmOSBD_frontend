'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Field } from '@/components/field';
import { Notice } from '@/components/status';
import { Switch } from '@/components/switch';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import type { Feature, FeatureKey, Plan } from '@/lib/types';
import { useSubmit } from '@/lib/use-submit';

export function PlanForm({ features, plan }: { features: Feature[]; plan?: Plan }) {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const tf = useTranslations('features');
  const tv = useTranslations('fields');
  const router = useRouter();
  const [isActive, setIsActive] = useState(plan?.isActive ?? false);
  const [included, setIncluded] = useState<FeatureKey[]>(plan?.features.map((feature) => feature.key) ?? []);
  const { submit, pending, message, invalid } = useSubmit();

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const limitOf = (key: string) => {
      const value = text(form, `limit-${key}`).trim();
      return value === '' ? null : Number(value);
    };
    const price = text(form, 'price').trim();
    const body = {
      name: text(form, 'name'),
      // An empty price becomes null, which the API rejects, instead of silently meaning free.
      monthlyPricePoisha: price === '' ? null : Math.round(Number(price) * 100),
      isActive,
      features: included.map((key) => ({ key, limit: limitOf(key) })),
    };
    const saved = await submit(() => (plan ? apiSend('PUT', `/admin/plans/${plan.id}`, body) : apiSend('POST', '/admin/plans', body)));
    if (!saved) return;
    router.push('/admin/plans');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:gap-6">
      {message && <Notice tone="danger">{message}</Notice>}
      <Card>
        <div className="grid items-start gap-4 sm:grid-cols-2 sm:gap-6">
          <Field name="name" maxLength={60} required defaultValue={plan?.name} label={t('planName')} error={invalid('name') && tv('name')} />
          <Field name="price" type="number" min={0} step="0.01" inputMode="decimal" required defaultValue={plan ? plan.monthlyPricePoisha / 100 : ''} label={t('price')} error={invalid('monthlyPricePoisha') && t('priceError')} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4">
          <span className="font-medium">{t('planIsActive')}</span>
          <Switch label={t('planIsActive')} checked={isActive} disabled={plan?.isTrial} onChange={setIsActive} />
        </div>
      </Card>
      <Card title={t('planFeatures')}>
        {invalid('features') && <Notice tone="danger">{t('limitError')}</Notice>}
        <ul className="divide-y divide-line">
          {features.map(({ key, kind }) => {
            const on = included.includes(key);
            return (
              <li key={key} className="grid min-h-14 grid-cols-[minmax(0,1fr)_100px] items-center gap-x-4 gap-y-2 py-2 sm:grid-cols-[minmax(0,1fr)_100px_200px]">
                <span className="font-medium">{tf(key)}</span>
                <Switch label={tf(key)} checked={on} onChange={(checked) => setIncluded(checked ? [...included, key] : included.filter((item) => item !== key))} />
                {kind !== 'SWITCH' && on && (
                  <input name={`limit-${key}`} type="number" min={0} step={1} inputMode="numeric" aria-label={t('limitFor', { feature: tf(key) })} placeholder={t('limit')} defaultValue={plan?.features.find((feature) => feature.key === key)?.limit ?? ''} className="h-11 w-full max-sm:col-span-2 rounded-control border border-field bg-white px-3 placeholder:text-muted" />
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-muted">{t('limitHint')}</p>
      </Card>
      <Button type="submit" pending={pending} className="sm:justify-self-start">
        {tc('save')}
      </Button>
    </form>
  );
}
