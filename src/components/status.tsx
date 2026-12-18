import { CircleCheck, CircleMinus, Clock, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

const TONES = {
  success: { icon: CircleCheck, className: 'bg-green-tint text-green' },
  pending: { icon: Clock, className: 'bg-gold-tint text-gold-text' },
  danger: { icon: TriangleAlert, className: 'bg-red-tint text-red' },
  neutral: { icon: CircleMinus, className: 'bg-canvas text-muted' },
};
type Tone = keyof typeof TONES;

/** Always an icon and words, because red and green look alike to some readers. */
export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium whitespace-nowrap ${className}`}>
      <Icon aria-hidden className="size-4" />
      {children}
    </span>
  );
}

export function Notice({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <p role={tone === 'danger' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-control px-3 py-2.5 ${className}`}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      {children}
    </p>
  );
}
