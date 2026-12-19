'use client';

import { HandCoins, Printer } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { Field, SelectField } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { apiSend } from '@/lib/api-client';
import { TAKA, dhakaDay, text } from '@/lib/format';
import { PAYMENT_METHODS } from '@/lib/types';
import { AmountField, readAmount } from './amount-field';

/** Enough to take money: whose account, and what is left to pay. */
interface Payable {
  case: { id: string } | null;
  client: { id: string; name: string };
  duePoisha: number;
}

function ReceiveDialog({ due, onClose }: { due: Payable; onClose: () => void }) {
  const t = useTranslations('fees');
  const tc = useTranslations('common');
  const tm = useTranslations('paymentMethods');
  const format = useFormatter();
  const router = useRouter();
  // Stays the same while the form is open, so a second try after a lost connection cannot save the money twice.
  const [requestId] = useState(() => crypto.randomUUID());

  async function save(form: FormData) {
    const { id } = await apiSend<{ id: string }>('POST', '/fee-payments', {
      requestId,
      ...(due.case ? { caseId: due.case.id } : { clientId: due.client.id }),
      amountPoisha: readAmount(form),
      method: text(form, 'method'),
      reference: text(form, 'reference'),
      paidOn: text(form, 'paidOn'),
      payerName: text(form, 'payerName'),
    });
    router.push(`/fees/receipts/${id}`);
  }

  return (
    <FormDialog title={t('receive')} submitLabel={t('save')} save={save} onClose={onClose}>
      {(invalid) => (
        <>
          <AmountField label={t('amount')} hint={t('dueHint', { amount: format.number(due.duePoisha / 100, TAKA) })} error={invalid('amountPoisha') && t('badAmount')} />
          <SelectField name="method" required defaultValue="" label={t('method')} error={invalid('method') && t('badMethod')}>
            <option value="" disabled>
              {tc('choose')}
            </option>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {tm(method)}
              </option>
            ))}
          </SelectField>
          <Field name="reference" maxLength={60} autoComplete="off" label={tc('optional', { label: t('reference') })} />
          <DateField name="paidOn" required defaultValue={dhakaDay(new Date())} label={t('paidOn')} error={invalid('paidOn') && t('badPaidOn')} />
          <Field name="payerName" maxLength={150} autoComplete="off" defaultValue={due.client.name} label={t('payer')} />
        </>
      )}
    </FormDialog>
  );
}

export function ReceiveButton({ due }: { due: Payable }) {
  const t = useTranslations('fees');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" icon={HandCoins} className="px-4" aria-label={t('receiveLabel', { name: due.client.name })} onClick={() => setOpen(true)}>
        {t('receive')}
      </Button>
      {open && <ReceiveDialog due={due} onClose={() => setOpen(false)} />}
    </>
  );
}

export function CancelPaymentButton({ paymentId }: { paymentId: string }) {
  const t = useTranslations('fees');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {t('cancelPayment')}
      </Button>
      {open && (
        <FormDialog
          title={t('cancelPayment')}
          submitLabel={t('cancelPayment')}
          onClose={() => setOpen(false)}
          save={(form) => apiSend('POST', `/fee-payments/${paymentId}/cancel`, { reason: text(form, 'reason') })}
        >
          {(invalid) => (
            <>
              <p>{t('cancelPaymentText')}</p>
              <Field name="reason" maxLength={300} autoComplete="off" required label={t('reason')} hint={t('reasonHint')} error={invalid('reason') && t('badReason')} />
            </>
          )}
        </FormDialog>
      )}
    </>
  );
}

export function PrintButton() {
  const t = useTranslations('fees');
  return (
    <Button icon={Printer} onClick={() => window.print()}>
      {t('print')}
    </Button>
  );
}
