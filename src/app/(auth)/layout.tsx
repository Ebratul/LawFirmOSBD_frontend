import Link from 'next/link';
import type { ReactNode } from 'react';
import { Brand } from '@/components/brand';
import { LanguageSwitch } from '@/components/language-switch';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-4 py-4 sm:justify-center">
      <header className="flex items-center justify-between">
        <Link href="/" className="rounded-control">
          <Brand />
        </Link>
        <LanguageSwitch />
      </header>
      <main className="rounded-card border border-line bg-white p-4 sm:p-6">{children}</main>
    </div>
  );
}
