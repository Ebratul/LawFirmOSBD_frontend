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
}

export function StatCard({ icon: Icon, label, value, href, note, alert }: StatCardProps) {
  return (
    <Link href={href} className="grid content-start gap-2 rounded-card border border-line bg-white p-4 hover:border-green sm:p-6">
      <span className="flex items-center gap-2 font-medium text-muted">
        <Icon aria-hidden className={`size-5 shrink-0 ${alert ? 'text-red' : 'text-green'}`} />
        {label}
      </span>
      <strong className={`text-[28px] leading-[1.3] font-semibold ${alert ? 'text-red' : ''}`}>{value}</strong>
      {note && <small className="text-sm text-muted">{note}</small>}
    </Link>
  );
}
