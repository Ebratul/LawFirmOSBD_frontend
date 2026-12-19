import type { Metadata } from 'next';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DetailList } from '@/components/detail-list';
import { PrintButton } from '@/components/print-button';
import { Notice } from '@/components/status';
import { linkClass } from '@/features/auth/auth-heading';
import { getCaseText } from '@/features/cases/case-text';
import { CancelPaymentButton } from '@/features/fees/payment-dialogs';
import { lockedSection } from '@/features/shell/section-gate';
import { allows, apiGet, getMe } from '@/lib/api-server';
import { TAKA, dayToDate, localDigits } from '@/lib/format';
import { amountInWords } from '@/lib/money';
import type { Payment } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations('fees'))('receiptTitle') };
}

/** Prints without the menu and buttons: they have `print:hidden`. */
export default async function ReceiptPage({ params }: { params: Promise<{ paymentId: string }> }) {
  const me = await getMe();
  if (!allows(me, 'payment:receive')) redirect('/dashboard');
  const locked = await lockedSection('fees');
  if (locked) return locked;

  const { data } = await apiGet<Payment>(`/fee-payments/${encodeURIComponent((await params).paymentId)}`);
  const t = await getTranslations('fees');
  const tm = await getTranslations('paymentMethods');
  const text = await getCaseText();
  const locale = await getLocale();
  const format = await getFormatter();
  const taka = (poisha: number) => format.number(poisha / 100, TAKA);
  const number = localDigits(String(data.receiptNo), locale);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href="/fees?view=payments" className={linkClass}>
          {allows(me, 'fee:read') ? t('back') : t('myPayments')}
        </Link>
        <div className="flex flex-wrap gap-3">
          {!data.cancelled && allows(me, 'fee:write') && <CancelPaymentButton paymentId={data.id} />}
          <PrintButton />
        </div>
      </div>
      <article className="w-full max-w-2xl justify-self-center rounded-card border border-line bg-white p-4 sm:p-8 print:max-w-none print:border-0 print:p-0">
        <header className="mb-6 border-b-2 border-green pb-4 text-center">
          <p className="text-xl font-semibold break-words">{me.firm.name}</p>
          <h1>{t('receiptTitle')}</h1>
        </header>
        {data.cancelled && (
          <div className="mb-6">
            <Notice tone="danger">
              <span>
                <strong className="font-semibold">{t('cancelledNotice', { reason: data.cancelled.reason })}</strong>
                <br />
                {t('cancelledBy', {
                  date: format.dateTime(new Date(data.cancelled.at), { dateStyle: 'medium' }),
                  name: data.cancelled.by?.name ?? '',
                })}
              </span>
            </Notice>
          </div>
        )}
        <DetailList
          items={[
            [t('number'), number],
            [t('date'), format.dateTime(dayToDate(data.paidOn), { dateStyle: 'long' })],
            [t('receivedFrom'), data.payerName],
            [t('sum'), <strong key="sum" className="text-xl font-semibold">{taka(data.amountPoisha)}</strong>],
            [t('inWords'), amountInWords(data.amountPoisha, locale)],
            [
              t('for'),
              data.case
                ? `${t('forCase', { title: text.title(data.case) })}\n${text.reference(data.case)} · ${text.court(data.case)}`
                : t('forClient'),
            ],
            [t('method'), [tm(data.method), data.reference].filter(Boolean).join(' · ')],
            [t('dueAfter'), !data.cancelled && taka(data.duePoisha)],
            [t('receivedBy'), data.receivedBy?.name],
          ]}
        />
        <p className="mt-16 ml-auto w-48 break-inside-avoid border-t border-ink pt-2 text-center">{t('signature')}</p>
      </article>
    </>
  );
}
