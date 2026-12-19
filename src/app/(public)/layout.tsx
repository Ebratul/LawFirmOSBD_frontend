import { Phone } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Brand } from '@/components/brand';
import { buttonClass } from '@/components/button';
import { LanguageSwitch } from '@/components/language-switch';
import { getSite, phoneLink } from '@/lib/site';

const linkClass = 'inline-flex min-h-11 items-center rounded-control px-3 font-medium hover:bg-green-tint';

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('landing');
  const tc = await getTranslations('common');
  const ta = await getTranslations('auth');
  const { operator, address, phone } = getSite(await getLocale());
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="fixed -top-20 left-4 z-20 rounded-control bg-ink px-4 py-2 text-white focus:top-4 print:hidden">
        {tc('skip')}
      </a>
      <header className="border-b border-line bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center px-4 py-2 sm:gap-x-2 sm:px-6">
          <Link href="/" className="mr-auto rounded-control py-1">
            <Brand />
          </Link>
          <nav aria-label={t('navLabel')} className="hidden md:flex">
            <Link href="/#work" className={linkClass}>{t('navWork')}</Link>
            <Link href="/#safety" className={linkClass}>{t('navSafety')}</Link>
            <Link href="/#price" className={linkClass}>{t('navPrice')}</Link>
          </nav>
          <LanguageSwitch />
          <Link href="/login" className={`${buttonClass('secondary')} max-sm:px-3`}>{ta('loginTitle')}</Link>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="grow outline-none">{children}</main>
      <footer className="border-t border-line bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 sm:px-6">
          <p className="mr-auto text-muted">
            LawFirmOSBD{operator && `, ${operator}`}
            {address && <span className="block text-sm">{address}</span>}
          </p>
          <nav aria-label={t('footerLabel')} className="-mx-3 flex flex-wrap">
            {phone && (
              <a href={phoneLink(phone)} className={`${linkClass} gap-2`}>
                <Phone aria-hidden className="size-5 text-muted" />
                {phone}
              </a>
            )}
            <Link href="/privacy" className={linkClass}>{t('privacy')}</Link>
            <Link href="/terms" className={linkClass}>{t('terms')}</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
