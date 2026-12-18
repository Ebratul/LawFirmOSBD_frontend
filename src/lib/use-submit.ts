'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ApiError } from './api-error';

/** Runs a change and tracks its busy state and error, with the message in the reader's language. */
export function useSubmit() {
  const t = useTranslations('errors');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiError>();

  async function submit(task: () => Promise<unknown>): Promise<boolean> {
    setPending(true);
    setError(undefined);
    let succeeded = true;
    try {
      await task();
    } catch (cause) {
      succeeded = false;
      setError(cause instanceof ApiError ? cause : new ApiError(0, 'UNKNOWN'));
    }
    setPending(false);
    return succeeded;
  }

  const key = error?.code as Parameters<typeof t.has>[0] | undefined;
  return {
    submit,
    pending,
    message: key && (t.has(key) ? t(key) : t('UNKNOWN')),
    invalid: (field: string): boolean => 
      error?.fields.some((path) => path === field || path.startsWith(`${field}.`)) ?? false,
  };
}
