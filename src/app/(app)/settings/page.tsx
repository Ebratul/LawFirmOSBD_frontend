import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card, PageHeader } from '@/components/card';
import { linkClass } from '@/features/auth/auth-heading';
import { DeleteFirm } from '@/features/settings/deletion';
import { DevicesCard } from '@/features/settings/devices-card';
import { ExportCard } from '@/features/settings/export-card';
import { NameForm } from '@/features/settings/name-form';
import { TwoStep } from '@/features/settings/two-step';
import { allows, getMe } from '@/lib/api-server';
import { formatPhone } from '@/lib/format';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('settings'))('title') };
}

export default async function SettingsPage() {
  const me = await getMe();
  const t = await getTranslations('settings');
  const ta = await getTranslations('auth');
  return (
    <>
      <PageHeader title={t('title')} />
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <Card title={t('profile')}>
          <p className="mb-4 text-muted">
            {ta('phone')}: <span className="tabular-nums">{formatPhone(me.user.phone)}</span>
          </p>
          <NameForm path="/users/me" label={ta('name')} value={me.user.name} autoComplete="name" />
        </Card>
        <Card title={t('firm')}>
          {allows(me, 'firm:manage') ? (
            <NameForm key={me.firm.id} path="/firm" label={ta('firmName')} value={me.firm.name} autoComplete="organization" />
          ) : (
            <>
              <p className="font-semibold">{me.firm.name}</p>
              <p className="text-sm text-muted">{t('firmReadonly')}</p>
            </>
          )}
        </Card>
        <Card title={t('security')}>
          <ul className="divide-y divide-line">
            <li className="py-3 first:pt-0 last:pb-0">
              <TwoStep {...me.twoStep} />
            </li>
            <li className="py-3 first:pt-0 last:pb-0">
              <Link href="/forgot-password" className={linkClass}>
                {t('changePassword')}
              </Link>
              <p className="text-sm text-muted">{t('changePasswordText')}</p>
            </li>
            {allows(me, 'activity:read') && (
              <li className="py-3 first:pt-0 last:pb-0">
                <Link href="/activity" className={linkClass}>
                  {t('activity')}
                </Link>
                <p className="text-sm text-muted">{t('activityText')}</p>
              </li>
            )}
          </ul>
        </Card>
        <DevicesCard />
        {allows(me, 'firm:manage') && (
          <>
            <ExportCard />
            {!me.firm.deletionDueAt && (
              <Card title={t('delete')}>
                <p className="mb-4 text-muted">{t('deleteText')}</p>
                <DeleteFirm name={me.firm.name} />
              </Card>
            )}
          </>
        )}
      </div>
    </>
  );
}
