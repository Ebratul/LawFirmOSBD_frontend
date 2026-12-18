import { ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { LanguageSwitch } from '@/components/language-switch';
import { AdminLogout } from '@/features/admin/logout';
import { MobileMenu, Sidebar } from '@/features/shell/sidebar';
import { getAdmin } from '@/lib/api-server';

export const metadata: Metadata = { robots: { index: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await getAdmin();
  const t = await getTranslations('admin');
  const tc = await getTranslations('common');
  return (
    <>
      <a href="#main" className="fixed -top-20 left-4 z-20 rounded-control bg-ink px-4 py-2 text-white focus:top-4">
        {tc('skip')}
      </a>
      <Sidebar area="admin" />
      <div className="lg:pl-66">
        {/* Dark, so staff never mistake it for a firm's own pages. */}
        <header className="sticky top-0 z-10 flex h-16 items-center gap-1 bg-ink px-2 text-white sm:gap-3 sm:px-6 [&_button:hover]:bg-green [&_svg]:text-white">
          <MobileMenu area="admin" />
          <p className="mr-auto flex min-w-0 items-center gap-2 font-semibold">
            <ShieldCheck aria-hidden className="size-5 shrink-0 max-sm:hidden" />
            <span className="truncate">{t('badge')}</span>
            <span className="truncate font-normal max-md:hidden">{admin.name}</span>
          </p>
          <LanguageSwitch />
          <AdminLogout />
        </header>
        <main id="main" tabIndex={-1} className="mx-auto grid max-w-7xl gap-4 p-4 outline-none sm:gap-6 sm:p-6">
          {children}
        </main>
      </div>
    </>
  );
}
