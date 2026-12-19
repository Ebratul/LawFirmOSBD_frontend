import Link from 'next/link';
import { linkClass } from '@/features/auth/auth-heading';

interface Row {
  label: string;
  value: string;
  note?: string;
  /** Where the reader can see or fix what is counted. */
  href?: string;
  /** Somebody must do something about it. */
  alert?: boolean;
}

/** Names on the left, numbers in one column on the right. */
export function CountList({ title, rows }: { title?: string; rows: Row[] }) {
  return (
    <div className="break-inside-avoid">
      {title && <h3 className="mb-2 font-semibold">{title}</h3>}
      <dl className="divide-y divide-line">
        {rows.map(({ label, value, note, href, alert }) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0 print:py-1.5">
            <dt className="min-w-0 break-words">
              {href ? (
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              ) : (
                label
              )}
              {note && <span className="ml-2 text-sm text-muted">{note}</span>}
            </dt>
            <dd className={`shrink-0 font-semibold tabular-nums ${alert ? 'text-red' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
