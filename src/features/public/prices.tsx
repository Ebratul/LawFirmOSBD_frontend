import { CircleCheck, Phone } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { TAKA } from '@/lib/format';
import { getSite, phoneLink } from '@/lib/site';
import type { FeatureKey, Offer } from '@/lib/types';

type Features = Offer['trial']['features'];
const WORK: readonly FeatureKey[] = ['CLIENTS', 'CASES', 'HEARINGS', 'DOCUMENTS', 'TASKS', 'CALENDAR', 'COMMUNICATION', 'FEES', 'REPORTS'];

/** AI is left out until it exists. */
function Included({ features }: { features: Features }) {
  const t = useTranslations('landing');
  const tf = useTranslations('features');
  const format = useFormatter();
  const limit = (key: FeatureKey) => features.find((feature) => feature.key === key)?.limit;
  const work = features.filter(({ key }) => WORK.includes(key));
  const members = limit('TEAM_MEMBERS');
  const storage = limit('STORAGE_MB');
  const sms = limit('SMS');
  const lines = [
    work.length === WORK.length ? t('allWork') : work.map(({ key }) => tf(key)).join(', '),
    members && t('members', { count: members }),
    storage && t('storage', { size: storage < 1024 ? `${format.number(storage)} MB` : `${format.number(storage / 1024, { maximumFractionDigits: 1 })} GB` }),
    sms && t('sms', { count: sms }),
  ].filter(Boolean);
  return (
    <ul className="grid gap-2">
      {lines.map((line) => (
        <li key={line} className="flex gap-2">
          <CircleCheck aria-hidden className="mt-1 size-5 shrink-0 text-green" />
          {line}
        </li>
      ))}
    </ul>
  );
}

/** Real prices from the plans that Super Admin has switched on. Never an invented one. */
export function Prices({ offer }: { offer: Offer | null }) {
  const t = useTranslations('landing');
  const ts = useTranslations('subscription');
  const format = useFormatter();
  const { phone } = getSite(useLocale());
  const plans = offer?.plans ?? [];
  return (
    <>
      <p className="mt-1 max-w-[42rem] text-muted">{t('priceText', { days: offer?.trial.days ?? 14 })}</p>
      <div className={`mt-6 grid gap-4 sm:gap-6 ${plans.length ? 'sm:grid-cols-2 xl:grid-cols-4' : 'lg:grid-cols-2'}`}>
        <div className="flex flex-col gap-4 rounded-card border border-green bg-white p-4 sm:p-6">
          <div>
            <h3 className="font-semibold">{t('trialName')}</h3>
            <p className="text-2xl font-semibold">{t('trialPrice', { days: offer?.trial.days ?? 14 })}</p>
          </div>
          {offer && <Included features={offer.trial.features} />}
          <Link href="/signup" className={`${buttonClass('secondary')} mt-auto`}>
            {t('start')}
          </Link>
        </div>
        {plans.map((plan) => (
          <div key={plan.name} className="flex flex-col gap-4 rounded-card border border-line bg-white p-4 sm:p-6">
            <div>
              <h3 className="font-semibold">{plan.name}</h3>
              <p className="text-2xl font-semibold">{ts('price', { price: format.number(plan.monthlyPricePoisha / 100, TAKA) })}</p>
            </div>
            <Included features={plan.features} />
          </div>
        ))}
        {plans.length === 0 && (
          <div className="rounded-card border border-line bg-white p-4 sm:p-6">
            <h3 className="font-semibold">{t('noPriceTitle')}</h3>
            <p className="mt-1 text-muted">{t('noPriceText')}</p>
            {phone && (
              <a href={phoneLink(phone)} className={`${buttonClass('secondary')} mt-4`}>
                <Phone aria-hidden className="size-5" />
                {phone}
              </a>
            )}
          </div>
        )}
      </div>
    </>
  );
}
