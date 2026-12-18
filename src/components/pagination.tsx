import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { buttonClass } from './button';

interface PaginationProps {
  path: string;
  page: number;
  pages: number;
  /** Current filters, kept when the page changes. */
  query?: Record<string, string>;
}

export function Pagination({ path, page, pages, query = {} }: PaginationProps) {
  const t = useTranslations('activity');
  if (pages <= 1) return null;
  const href = (to: number) => `${path}?${new URLSearchParams({ ...query, page: String(to) })}`;
  return (
    <nav aria-label={t('page', { page, pages })} className="flex items-center gap-4">
      {page > 1 && <Link href={href(page - 1)} className={buttonClass('secondary')}>{t('newer')}</Link>}
      <p className="text-muted">{t('page', { page, pages })}</p>
      {page < pages && <Link href={href(page + 1)} className={buttonClass('secondary')}>{t('older')}</Link>}
    </nav>
  );
}
