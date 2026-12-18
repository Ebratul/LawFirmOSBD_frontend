'use client';

import { useTranslations } from 'next-intl';
import { SelectField } from '@/components/field';
import type { Person } from '@/lib/types';

interface PersonFieldProps {
  name: string;
  label: string;
  team: Person[];
  /** Who has it now. Offered even after leaving the team, so saving does not take it away. */
  current?: Person | null;
  defaultValue?: string;
}

export function PersonField({ team, current, defaultValue = current?.userId ?? '', ...props }: PersonFieldProps) {
  const t = useTranslations('cases');
  const people = current && !team.some((person) => person.userId === current.userId) ? [...team, current] : team;
  return (
    <SelectField {...props} defaultValue={defaultValue}>
      <option value="">{t('nobody')}</option>
      {people.map((person) => (
        <option key={person.userId} value={person.userId}>
          {person.name}
        </option>
      ))}
    </SelectField>
  );
}
