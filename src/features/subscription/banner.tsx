import { getFormatter, getNow, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Notice } from '@/components/status';
import { allows } from '@/lib/api-server';
import type { Me } from '@/lib/types';

const WARN_DAYS = 3;

/** Shown above every page when the subscription needs attention. Otherwise nothing. */
export async function SubscriptionBanner({ me }: { me: Me }) {
  const { status, periodEnd, graceEndsAt } = me.subscription;
  const t = await getTranslations('subscription');
  const format = await getFormatter();
  const day = (value: string | null) => (value ? format.dateTime(new Date(value), { day: 'numeric', month: 'long' }) : '');

  const now = (await getNow()).getTime();
  const trialEndsSoon = status === 'TRIAL' && periodEnd !== null && Date.parse(periodEnd) - now < WARN_DAYS * 86_400_000;
  if (status === 'ACTIVE' || (status === 'TRIAL' && !trialEndsSoon)) return null;

  return (
    <div className="print:hidden">
      <Notice tone={status === 'EXPIRED' ? 'danger' : 'pending'}>
      <span>
        {status === 'TRIAL' && t('bannerTrial', { date: day(periodEnd) })}
        {status === 'GRACE' && t('bannerGrace', { date: day(graceEndsAt) })}
        {status === 'EXPIRED' && t('bannerExpired')}{' '}
        {allows(me, 'subscription:read') && (
          <Link href="/subscription" className="font-semibold underline underline-offset-4">
            {t('bannerLink')}
          </Link>
        )}
      </span>
      </Notice>
    </div>
  );
}
