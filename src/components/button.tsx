import { LoaderCircle, type LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

const VARIANTS = {
  primary: 'bg-green text-white hover:bg-ink',
  secondary: 'border border-field bg-white text-ink hover:bg-green-tint',
  danger: 'bg-red text-white hover:bg-ink',
};

export const buttonClass = (variant: keyof typeof VARIANTS = 'primary'): string =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 font-semibold transition-colors disabled:opacity-60 ${VARIANTS[variant]}`;

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof VARIANTS;
  icon?: LucideIcon;
  pending?: boolean;
}

export function Button({ variant, icon: Icon, pending, className = '', children, ...props }: ButtonProps) {
  return (
    <button type="button" {...props} disabled={pending || props.disabled} aria-busy={pending} className={`${buttonClass(variant)} ${className}`}>
      {pending ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : Icon && <Icon aria-hidden className="size-5" />}
      {children}
    </button>
  );
}
