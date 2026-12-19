'use client';

import { useRouter } from 'next/navigation';
import { Notice } from '@/components/status';
import { Switch } from '@/components/switch';
import { apiSend } from '@/lib/api-client';
import { useSubmit } from '@/lib/use-submit';

export function ReminderSwitch({ label, enabled }: { label: string; enabled: boolean }) {
  const router = useRouter();
  const { submit, pending, message } = useSubmit();

  async function set(next: boolean) {
    if (await submit(() => apiSend('PUT', '/reminders/settings', { enabled: next }))) router.refresh();
  }

  return (
    <>
      <Switch label={label} checked={enabled} disabled={pending} onChange={(next) => void set(next)} />
      {message && (
        <div className="basis-full">
          <Notice tone="danger">{message}</Notice>
        </div>
      )}
    </>
  );
}
