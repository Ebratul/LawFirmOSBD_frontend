import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { linkClass } from './auth-heading';

/** Opens in a new tab, so that a half-filled form is not lost. */
export function AcceptTerms() {
  const t = useTranslations('auth');
  const link = (href: string) =>
    function LegalLink(chunks: React.ReactNode) {
      return (
        <Link href={href} target="_blank" className={linkClass}>
          {chunks}
        </Link>
      );
    };
  return <p className="text-sm text-muted">{t.rich('acceptTerms', { terms: link('/terms'), privacy: link('/privacy') })}</p>;
}
