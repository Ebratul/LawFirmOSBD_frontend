import { LoaderCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function Loading() {
  const t = useTranslations('common');
  return (
    <p role="status" className="flex items-center gap-2 py-8 text-muted">
      <LoaderCircle aria-hidden className="size-5 animate-spin" />
      {t('loading')}
    </p>
  );
}
