'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/button';
import { FormDialog } from '@/components/form-dialog';
import { apiSend } from '@/lib/api-client';

/** Signs one device out, or every other one when no device is given. */
export function EndSession({ device }: { device?: { id: string; name: string } }) {
  const t = useTranslations('settings');
  const [open, setOpen] = useState(false);
  const label = device ? t('signOut') : t('signOutOthers');
  return (
    <>
      <Button variant="secondary" aria-label={device && t('signOutLabel', { name: device.name })} onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open && (
        <FormDialog
          title={label}
          submitLabel={label}
          save={() => (device ? apiSend('DELETE', `/auth/sessions/${device.id}`) : apiSend('POST', '/auth/sessions/end-others'))}
          onClose={() => setOpen(false)}
        >
          {() => <p>{device ? t('signOutText', { name: device.name }) : t('signOutOthersText')}</p>}
        </FormDialog>
      )}
    </>
  );
}
