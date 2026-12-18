'use client';

import { useTranslations } from 'next-intl';

interface SwitchProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

/** Shows its state in words as well as by position and colour. */
export function Switch({ label, checked, disabled, onChange }: SwitchProps) {
  const t = useTranslations('common');
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className="inline-flex min-h-11 items-center gap-2 rounded-control px-1 font-medium disabled:opacity-60">
      <span aria-hidden className={`flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${checked ? 'justify-end border-green bg-green' : 'border-field bg-white'}`}>
        <span className={`size-4 rounded-full ${checked ? 'bg-white' : 'bg-field'}`} />
      </span>
      <span aria-hidden className="min-w-9 text-left">{checked ? t('on') : t('off')}</span>
    </button>
  );
}
