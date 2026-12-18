'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { dayToDate, isDay } from '@/lib/format';
import { Field } from './field';

interface DateFieldProps {
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
  error?: string | false;
  /** A day in court: warns about Friday and Saturday. */
  inCourt?: boolean;
}

/** Writes the chosen date out with its weekday, so a wrong day is noticed before saving. */
export function DateField({ defaultValue = '', inCourt, ...props }: DateFieldProps) {
  const t = useTranslations('hearings');
  const format = useFormatter();
  const [value, setValue] = useState(defaultValue);
  const date = isDay(value) ? format.dateTime(dayToDate(value), { dateStyle: 'full' }) : undefined;
  const closed = inCourt && isDay(value) && [5, 6].includes(new Date(value).getUTCDay());
  return (
    <div className="grid gap-1">
      <Field {...props} type="date" value={value} onChange={(event) => setValue(event.target.value)} />
      <p aria-live="polite" className={`text-sm ${closed ? 'text-gold-text' : 'text-muted'}`}>
        {date && closed ? t('courtClosed', { date }) : date}
      </p>
    </div>
  );
}
