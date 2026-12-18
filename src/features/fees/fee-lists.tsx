import { useFormatter, useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { PhoneLink } from '@/components/detail-list';
import { StatusPill } from '@/components/status';
import { linkClass } from '@/features/auth/auth-heading';
import { useCaseText } from '@/features/cases/case-text';
import { TAKA, dayToDate, formatPhone, localDigits } from '@/lib/format';
import type { CaseSummary, Due, Fee, Payment } from '@/lib/types';
import { EditFeeButton } from './fee-dialog';
import { ReceiveButton } from './payment-dialogs';

interface ListProps {
  canWrite: boolean;
  /** Off on the page of the case itself. */
  showOwner?: boolean;
}

const ROW = 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0';

/** The case, or the client when there is no case. */
function OwnerLink({ case: legalCase, client }: { case: CaseSummary | null; client: { id: string; name: string } | null }) {
  const t = useTranslations('fees');
  const text = useCaseText();
  if (legalCase) {
    return (
      <Link href={`/cases/${legalCase.id}`} className={linkClass}>
        {text.title(legalCase)}
      </Link>
    );
  }
  return (
    client && (
      <span>
        <Link href={`/clients/${client.id}`} className={linkClass}>
          {client.name}
        </Link>{' '}
        <span className="text-muted">({t('noCase')})</span>
      </span>
    )
  );
}

export function DueList({ dues, canWrite, showOwner = true }: ListProps & { dues: Due[] }) {
  const t = useTranslations('fees');
  const format = useFormatter();
  const text = useCaseText();
  const taka = (poisha: number) => format.number(poisha / 100, TAKA);
  return (
    <ul className="divide-y divide-line">
      {dues.map((due) => (
        <li key={due.case?.id ?? due.client.id} className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="grid min-w-0 gap-1 break-words">
            {showOwner && <OwnerLink {...due} />}
            {showOwner && due.case && <p className="text-sm text-muted">{text.reference(due.case)}</p>}
            <p className="text-lg font-semibold text-red">
              <span className="text-base font-medium">{t('due')}</span> {taka(due.duePoisha)}
            </p>
            <p className="text-sm text-muted">{t('duePart', { agreed: taka(due.agreedPoisha), paid: taka(due.paidPoisha) })}</p>
            {showOwner && due.client.phone && (
              <p className="text-sm">
                <PhoneLink phone={due.client.phone} text={formatPhone(due.client.phone)} />
              </p>
            )}
          </div>
          {canWrite && (
            <div>
              <ReceiveButton due={due} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function FeeList({ fees, canWrite, showOwner = true }: ListProps & { fees: Fee[] }) {
  const format = useFormatter();
  return (
    <ul className="divide-y divide-line">
      {fees.map((fee) => (
        <li key={fee.id} className={ROW}>
          <div className="min-w-0 break-words">
            <p className="font-medium">{fee.title}</p>
            <p className="text-sm text-muted">{format.dateTime(dayToDate(fee.agreedOn), { dateStyle: 'medium' })}</p>
            {showOwner && <OwnerLink {...fee} />}
          </div>
          <div className="grid justify-items-end gap-2 sm:flex sm:items-center sm:gap-4">
            <p className="font-semibold">{format.number(fee.amountPoisha / 100, TAKA)}</p>
            {canWrite && <EditFeeButton fee={fee} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PaymentList({ payments, showOwner = true }: Omit<ListProps, 'canWrite'> & { payments: Payment[] }) {
  const t = useTranslations('fees');
  const tm = useTranslations('paymentMethods');
  const locale = useLocale();
  const format = useFormatter();
  return (
    <ul className="divide-y divide-line">
      {payments.map((payment) => (
        <li key={payment.id} className={ROW}>
          <div className="min-w-0 break-words">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link href={`/fees/receipts/${payment.id}`} className={linkClass}>
                {t('receipt', { number: localDigits(String(payment.receiptNo), locale) })}
              </Link>
              {payment.cancelled && <StatusPill tone="neutral">{t('cancelled')}</StatusPill>}
            </p>
            <p className="text-sm text-muted">
              {format.dateTime(dayToDate(payment.paidOn), { dateStyle: 'medium' })} · {tm(payment.method)} · {payment.payerName}
            </p>
            {showOwner && <OwnerLink {...payment} />}
          </div>
          <p className={`font-semibold ${payment.cancelled ? 'text-muted line-through' : ''}`}>{format.number(payment.amountPoisha / 100, TAKA)}</p>
        </li>
      ))}
    </ul>
  );
}
