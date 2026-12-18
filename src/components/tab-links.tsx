import { useFormatter } from 'next-intl';
import Link from 'next/link';

interface Tab {
  href: string;
  label: string;
  current: boolean;
  /** Things waiting there. Zero is not shown. */
  count?: number;
}

/** Views of one page. Each has its own address, so the back button works. */
export function TabLinks({ label, tabs }: { label: string; tabs: Tab[] }) {
  const format = useFormatter();
  return (
    <nav aria-label={label} className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.current ? 'page' : undefined}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-field bg-white px-4 font-medium hover:bg-green-tint aria-[current=page]:border-green aria-[current=page]:bg-green aria-[current=page]:text-white"
        >
          {tab.label}
          {!!tab.count && (
            <span className="rounded-full bg-red-tint px-2 text-sm font-semibold text-red">{format.number(tab.count)}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
