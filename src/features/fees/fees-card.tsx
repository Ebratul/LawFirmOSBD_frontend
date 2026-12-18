import { getFormatter, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card } from '@/components/card';
import { StatusPill } from '@/components/status';
import { linkClass } from '@/features/auth/auth-heading';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { TAKA } from '@/lib/format';
import type { Due, Fee, FeeTotals, Payment } from '@/lib/types';
import { AddFeeButton, type AccountLink } from './fee-dialog';
import { DueList, FeeList, PaymentList } from './fee-lists';

const LIMIT = 50;

type FeesCardProps = AccountLink & {
  /** Off for an archived client. Money that is still due can be received. */
  canAdd?: boolean;
};

/** Fees, dues and receipts of one case, or of one client with all their cases. Nothing for a person who may not see money. */
export async function FeesCard({ canAdd = true, ...account }: FeesCardProps) {
  const me = await getMe();
  if (!me.features.includes('FEES') || !allows(me, 'fee:read')) return null;
  const of = account.caseId ? `caseId=${account.caseId}` : `clientId=${account.clientId}`;
  const showOwner = !account.caseId;
  const [totals, { data: dues }, { data: fees }, payments] = await Promise.all([
    // One case is one account, so its line in the dues says the same.
    showOwner ? apiGet<FeeTotals>(`/fees/totals?${of}`) : undefined,
    apiGet<Due[]>(`/fees/dues?${of}&limit=${LIMIT}`),
    apiGet<Fee[]>(`/fees?${of}&limit=${LIMIT}`),
    apiGet<Payment[]>(`/fee-payments?${of}&limit=${LIMIT}`),
  ]);
  const t = await getTranslations('fees');
  const format = await getFormatter();
  const taka = (poisha: number) => format.number(poisha / 100, TAKA);
  const canWrite = allows(me, 'fee:write');
  const hasAny = fees.length > 0 || payments.data.length > 0;
  return (
    <Card title={t('title')} action={canWrite && canAdd && <AddFeeButton account={account} />}>
      {!hasAny && <p className="text-muted">{showOwner ? t('clientEmpty') : t('caseEmpty')}</p>}
      {hasAny && (
        <div className="grid gap-6">
          {totals && (
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
              {([['agreed', totals.data.agreedPoisha], ['paid', totals.data.paidPoisha], ['due', totals.data.duePoisha]] as const).map(([key, poisha]) => (
                <div key={key}>
                  <dt className="text-sm text-muted">{t(key)}</dt>
                  <dd className="text-lg font-semibold">{taka(poisha)}</dd>
                </div>
              ))}
            </dl>
          )}
          {dues.length > 0 ? (
            <DueList dues={dues} canWrite={canWrite} showOwner={showOwner} />
          ) : (
            fees.length > 0 && (
              <p>
                <StatusPill tone="success">{t('settled')}</StatusPill>
              </p>
            )
          )}
          {fees.length > 0 && (
            <div className="border-t border-line pt-4">
              <h3 className="mb-3 font-semibold">{t('feesTitle')}</h3>
              <FeeList fees={fees} canWrite={canWrite} showOwner={showOwner} />
            </div>
          )}
          {payments.data.length > 0 && (
            <div className="border-t border-line pt-4">
              <h3 className="mb-3 font-semibold">{t('paymentsTitle')}</h3>
              <PaymentList payments={payments.data} showOwner={showOwner} />
            </div>
          )}
        </div>
      )}
      {(payments.meta?.total ?? 0) > LIMIT && (
        <Link href="/fees?view=payments" className={`${linkClass} mt-4 inline-block`}>
          {t('more')}
        </Link>
      )}
    </Card>
  );
}
