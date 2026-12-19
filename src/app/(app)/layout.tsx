import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { LanguageSwitch } from '@/components/language-switch';
import { DeletionBanner } from '@/features/settings/deletion-banner';
import { AccountMenu } from '@/features/shell/account-menu';
import { MobileMenu, Sidebar } from '@/features/shell/sidebar';
import { SubscriptionBanner } from '@/features/subscription/banner';
import { getMe } from '@/lib/api-server';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const me = await getMe();
  const t = await getTranslations('common');
  return (
    <>
      <a href="#main" className="fixed -top-20 left-4 z-20 rounded-control bg-ink px-4 py-2 text-white focus:top-4 print:hidden">
        {t('skip')}
      </a>
      <Sidebar area="app" features={me.features} permissions={me.permissions} />
      <div className="lg:pl-66 print:pl-0">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-1 border-b border-line bg-white px-2 sm:gap-3 sm:px-6 print:hidden">
          <MobileMenu area="app" features={me.features} permissions={me.permissions} />
          <p className="mr-auto truncate font-semibold">{me.firm.name}</p>
          <LanguageSwitch />
          <AccountMenu me={me} />
        </header>
        <main id="main" tabIndex={-1} className="mx-auto grid max-w-7xl gap-4 p-4 outline-none sm:gap-6 sm:p-6">
          <DeletionBanner me={me} />
          <SubscriptionBanner me={me} />
          {children}
        </main>
      </div>
    </>
  );
}
