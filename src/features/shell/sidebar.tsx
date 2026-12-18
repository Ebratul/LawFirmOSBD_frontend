'use client';

import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { Brand } from '@/components/brand';
import { NAV } from './nav-items';

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  return (
    <nav aria-label={t('label')} className="grid flex-1 content-start gap-4 overflow-y-auto px-3 py-4">
      {NAV.map(({ group, items }) => (
        <div key={group ?? 'top'}>
          {group && <p className="px-3 pb-1 text-[13px] font-medium text-muted">{t(group)}</p>}
          <ul>
            {items.map(({ key, icon: Icon }) => (
              <li key={key}>
                <Link
                  href={`/${key}`}
                  onClick={onNavigate}
                  aria-current={pathname === `/${key}` ? 'page' : undefined}
                  className="group grid min-h-11 grid-cols-[20px_1fr] items-center gap-3 rounded-control px-3 font-medium hover:bg-green-tint aria-[current=page]:bg-green aria-[current=page]:text-white"
                >
                  <Icon aria-hidden className="size-5 text-muted group-aria-[current=page]:text-white" />
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-66 flex-col border-r border-line bg-white lg:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-6">
        <Brand />
      </div>
      <NavList />
    </aside>
  );
}

/** Below 1024 px the same menu opens in a native dialog, which handles focus and Escape. */
export function MobileMenu() {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-label={t('open')} className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-green-tint lg:hidden">
        <Menu aria-hidden className="size-5" />
      </button>
      <dialog ref={dialog} aria-label={t('label')} onClick={(event) => { if (event.target === event.currentTarget) close(); }} className="m-0 h-dvh max-h-none w-66 bg-white text-ink">
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pr-2 pl-6">
            <Brand />
            <button type="button" onClick={close} aria-label={tc('close')} className="grid size-11 place-items-center rounded-control hover:bg-green-tint">
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <NavList onNavigate={close} />
        </div>
      </dialog>
    </>
  );
}
