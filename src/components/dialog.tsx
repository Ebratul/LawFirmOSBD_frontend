'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** Native dialog: starts in the first field, keeps focus inside, closes with Escape and returns focus when closed. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useTranslations('common');

  // A layout effect, so close() runs while the dialog is still on the page and can return focus.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // The browser would choose the close button, because it comes first.
    dialog?.querySelector<HTMLElement>('form :is(input, select, textarea)')?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} onCancel={(event) => { event.preventDefault(); onClose(); }} aria-label={title} className="m-auto w-[calc(100%-32px)] max-w-md rounded-card bg-white p-4 text-ink sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2>{title}</h2>
        <button type="button" onClick={onClose} aria-label={t('close')} className="-mr-2 grid size-11 place-items-center rounded-control hover:bg-green-tint">
          <X aria-hidden className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
