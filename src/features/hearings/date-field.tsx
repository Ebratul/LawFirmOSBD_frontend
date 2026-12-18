'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Field } from '@/components/field';
import { dayToDate, isDay } from '@/lib/format';

interface DateFieldProps {
  name: string;
  label: string;
  defaultValue?: string;
  min?: string;
  error?: string | false;
}

/** Writes the chosen date out with its weekday, and warns about Friday and Saturday. */
export function DateField({ defaultValue = '', ...props }: DateFieldProps) {
  const t = useTranslations('hearings');
  const format = useFormatter();
  const [value, setValue] = useState(defaultValue);
  const date = isDay(value) ? format.dateTime(dayToDate(value), { dateStyle: 'full' }) : undefined;
  const weekend = isDay(value) && [5, 6].includes(new Date(value).getUTCDay());
  return (
    <div className="grid gap-1">
      <Field {...props} type="date" required value={value} onChange={(event) => setValue(event.target.value)} />
      <p aria-live="polite" className={`text-sm ${weekend ? 'text-gold-text' : 'text-muted'}`}>
        {date && weekend ? t('courtClosed', { date }) : date}
      </p>
    </div>
  );
}
