'use client';

import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState, type ComponentProps, type ReactNode } from 'react';

const CONTROL =
  'h-11 w-full rounded-control border border-field bg-white px-3 aria-invalid:border-red focus-visible:outline-offset-1';

interface Shared {
  label: string;
  hint?: string;
  /** Shown below the field in red. */
  error?: string | false;
}

function Wrapper({ id, label, hint, error, children }: Shared & { id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={`flex items-start gap-1.5 text-sm ${error ? 'text-red' : 'text-muted'}`}>
          {error && <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />}
          {error || hint}
        </p>
      )}
    </div>
  );
}

const describe = (id: string, { hint, error }: Shared) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? `${id}-note` : undefined,
});

export function Field({ label, hint, error, className = '', ...props }: Shared & ComponentProps<'input'>) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <input {...props} {...describe(id, { label, hint, error })} className={`${CONTROL} ${className}`} />
    </Wrapper>
  );
}

export function PasswordField({ label, hint, error, ...props }: Shared & ComponentProps<'input'>) {
  const id = useId();
  const t = useTranslations('auth');
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <input {...props} {...describe(id, { label, hint, error })} type={visible ? 'text' : 'password'} className={`${CONTROL} pr-12`} />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? t('hidePassword') : t('showPassword')}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-control text-muted hover:text-ink"
        >
          <Icon aria-hidden className="size-5" />
        </button>
      </div>
    </Wrapper>
  );
}

export function SelectField({ label, hint, error, children, ...props }: Shared & ComponentProps<'select'>) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <select {...props} {...describe(id, { label, hint, error })} className={CONTROL}>
        {children}
      </select>
    </Wrapper>
  );
}

export function TextArea({ label, hint, error, rows = 4, ...props }: Shared & ComponentProps<'textarea'>) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error}>
      <textarea {...props} rows={rows} {...describe(id, { label, hint, error })} className={`${CONTROL} h-auto py-2.5`} />
    </Wrapper>
  );
}

/** A text field that offers common answers. The reader can still type anything. */
export function SuggestField({ options, ...props }: ComponentProps<typeof Field> & { options: readonly string[] }) {
  const id = useId();
  return (
    <div>
      <Field {...props} list={id} autoComplete="off" />
      <datalist id={id}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </div>
  );
}
