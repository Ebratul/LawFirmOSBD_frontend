import type { ReactNode } from 'react';

/** Labels with their values. A row without a value is left out. */
export function DetailList({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="divide-y divide-line">
      {items.map(
        ([label, value]) =>
          value && (
            <div key={label} className="grid gap-x-4 py-3 first:pt-0 last:pb-0 sm:grid-cols-[160px_minmax(0,1fr)] print:grid-cols-[160px_minmax(0,1fr)] print:py-2">
              <dt className="text-muted">{label}</dt>
              <dd className="break-words whitespace-pre-line">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

/** A number that opens the phone app when tapped. */
export function PhoneLink({ phone, text }: { phone: string; text: string }) {
  return (
    <a href={`tel:${phone}`} className="font-medium text-green tabular-nums hover:underline">
      {text}
    </a>
  );
}
