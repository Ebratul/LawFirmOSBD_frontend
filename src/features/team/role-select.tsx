'use client';

import { useTranslations } from 'next-intl';
import { SelectField } from '@/components/field';
import { ROLES, type Role } from '@/lib/types';

export function RoleSelect({ defaultValue }: { defaultValue: Role }) {
  const t = useTranslations('team');
  const tr = useTranslations('roles');
  return (
    <SelectField name="role" defaultValue={defaultValue} label={t('role')} hint={t('ownerHint')}>
      {ROLES.map((role) => (
        <option key={role} value={role}>
          {tr(role)}
        </option>
      ))}
    </SelectField>
  );
}
