'use client';

import { Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { SuggestField } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { apiSend } from '@/lib/api-client';
import { dhakaDay, text } from '@/lib/format';
import { SUGGESTIONS } from '@/lib/suggestions';
import type { Fee } from '@/lib/types';
import { AmountField, readAmount } from './amount-field';

/** One of the two: a case, or a client for work without a case. */
export type AccountLink = { caseId: string; clientId?: never } | { clientId: string; caseId?: never };

type FeeDialogProps = { onClose: () => void } & ({ fee: Fee; account?: never } | { account: AccountLink; fee?: never });

function FeeDialog({ fee, account, onClose }: FeeDialogProps) {
  const t = useTranslations('fees');
  const suggest = SUGGESTIONS[useLocale()];

  function save(form: FormData) {
    const body = { title: text(form, 'title'), amountPoisha: readAmount(form), agreedOn: text(form, 'agreedOn') };
    return fee ? apiSend('PUT', `/fees/${fee.id}`, body) : apiSend('POST', '/fees', { ...body, ...account });
  }

  return (
    <FormDialog
      title={fee ? t('editTitle') : t('add')}
      onClose={onClose}
      save={async (form) => save(form)}
      remove={fee && { label: t('cancelFee'), question: t('cancelFeeText'), run: () => apiSend('POST', `/fees/${fee.id}/cancel`) }}
    >
      {(invalid) => (
        <>
          <SuggestField name="title" options={suggest.fee} maxLength={150} required defaultValue={fee?.title} label={t('what')} error={invalid('title') && t('badTitle')} />
          <AmountField label={t('amount')} defaultPoisha={fee?.amountPoisha} error={invalid('amountPoisha') && t('badAmount')} />
          <DateField name="agreedOn" required defaultValue={fee?.agreedOn ?? dhakaDay(new Date())} label={t('agreedOn')} error={invalid('agreedOn') && t('badDate')} />
        </>
      )}
    </FormDialog>
  );
}

export function AddFeeButton({ account }: { account: AccountLink }) {
  const t = useTranslations('fees');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" icon={Plus} onClick={() => setOpen(true)}>
        {account.caseId ? t('add') : t('addNoCase')}
      </Button>
      {open && <FeeDialog account={account} onClose={() => setOpen(false)} />}
    </>
  );
}

export function EditFeeButton({ fee }: { fee: Fee }) {
  const t = useTranslations('fees');
  const tc = useTranslations('common');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" className="px-3" aria-label={t('editLabel', { title: fee.title })} onClick={() => setOpen(true)}>
        {tc('edit')}
      </Button>
      {open && <FeeDialog fee={fee} onClose={() => setOpen(false)} />}
    </>
  );
}
