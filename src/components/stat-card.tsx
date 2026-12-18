import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
  note?: string;
  /** Something is waiting for the reader. */
  alert?: boolean;
  /** Label and value on one line on a phone. For values that are too long for two cards in a row, such as money. */
  wide?: boolean;
}

export function StatCard({ icon: Icon, label, value, href, note, alert, wide }: StatCardProps) {
  return (
    <Link href={href} className={`grid content-start gap-2 rounded-card border border-line bg-white p-4 hover:border-green sm:p-6 ${wide ? 'max-md:grid-cols-[minmax(0,1fr)_auto] max-md:items-center' : ''}`}>
      <span className="flex items-center gap-2 font-medium text-muted">
        <Icon aria-hidden className={`size-5 shrink-0 ${alert ? 'text-red' : 'text-green'}`} />
        {label}
      </span>
      <strong className={`${wide ? 'text-xl md:text-[28px]' : 'text-[28px]'} leading-[1.3] font-semibold ${alert ? 'text-red' : ''}`}>{value}</strong>
      {note && <small className="text-sm text-muted">{note}</small>}
    </Link>
  );
}
