'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import { Field } from '@/components/field';
import { ApiError } from '@/lib/api-error';
import { text } from '@/lib/format';
import { amountInWords, toPoisha, toTyped } from '@/lib/money';

interface AmountFieldProps {
  label: string;
  defaultPoisha?: number;
  hint?: string;
  error?: string | false;
}

/** Takes Bangla or English digits, and writes the amount out in words, so an extra zero is noticed before saving. */
export function AmountField({ defaultPoisha, ...props }: AmountFieldProps) {
  const locale = useLocale();
  const [value, setValue] = useState(defaultPoisha ? toTyped(defaultPoisha) : '');
  const poisha = toPoisha(value);
  return (
    <div className="grid gap-1">
      <Field {...props} name="amount" inputMode="decimal" autoComplete="off" maxLength={20} required value={value} onChange={(event) => setValue(event.target.value)} />
      <p aria-live="polite" className="text-sm text-muted">
        {poisha && amountInWords(poisha, locale)}
      </p>
    </div>
  );
}

/** The amount in poisha. Marks the field when it cannot be read. */
export function readAmount(form: FormData): number {
  const poisha = toPoisha(text(form, 'amount'));
  if (!poisha) throw new ApiError(0, 'VALIDATION_ERROR', ['amountPoisha']);
  return poisha;
}
