'use client';

import { FileArchive, FileSpreadsheet, FolderDown } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button, buttonClass } from '@/components/button';
import { Card } from '@/components/card';
import { PasswordField } from '@/components/field';
import { FormDialog } from '@/components/form-dialog';
import { apiSend } from '@/lib/api-client';
import { text } from '@/lib/format';
import type { ExportPart } from '@/lib/types';

const EXPORT = '/api/v1/firm/export';
const linkClass = `${buttonClass('secondary')} w-full justify-start text-left`;

/** For the owner. The password opens the downloads for an hour, in this browser only. */
export function ExportCard() {
  const t = useTranslations('settings');
  const ta = useTranslations('auth');
  const tf = useTranslations('fields');
  const format = useFormatter();
  const [asking, setAsking] = useState(false);
  const [parts, setParts] = useState<ExportPart[]>();

  const files = (count: number) => t('exportFiles', { count });
  const size = (bytes: number) => `${format.number(Math.max(bytes / 1024 / 1024, 0.1), { maximumFractionDigits: 1 })} MB`;
  return (
    <Card title={t('export')}>
      <p className="mb-4 text-muted">{t('exportText')}</p>
      {parts ? (
        <div className="grid gap-3" role="status">
          <a href={`${EXPORT}/records`} download className={linkClass}>
            <FileSpreadsheet aria-hidden className="size-5 shrink-0 text-green" />
            {t('exportRecords')}
          </a>
          {parts.map(({ part, files: count, bytes }) => (
            <a key={part} href={`${EXPORT}/documents/${part}`} download className={linkClass}>
              <FileArchive aria-hidden className="size-5 shrink-0 text-green" />
              <span>
                {parts.length > 1 ? t('exportPart', { part }) : t('exportDocuments')}{' '}
                <span className="font-normal text-muted">
                  ({files(count)}, {size(bytes)})
                </span>
              </span>
            </a>
          ))}
          {parts.length === 0 && <p className="text-sm text-muted">{t('exportNoFiles')}</p>}
          <p className="text-sm text-muted">{t('exportCare')}</p>
        </div>
      ) : (
        <Button variant="secondary" icon={FolderDown} onClick={() => setAsking(true)}>
          {t('exportStart')}
        </Button>
      )}
      {asking && (
        <FormDialog
          title={t('export')}
          submitLabel={t('exportContinue')}
          save={async (form) => {
            const { documents } = await apiSend<{ documents: ExportPart[] }>('POST', '/firm/export', { password: text(form, 'password') });
            setParts(documents);
            // The links stop working with the pass, so ask again instead of showing dead links.
            setTimeout(() => setParts(undefined), 55 * 60_000);
          }}
          onClose={() => setAsking(false)}
        >
          {(invalid) => <PasswordField name="password" autoComplete="current-password" required label={ta('password')} error={invalid('password') && tf('password')} />}
        </FormDialog>
      )}
    </Card>
  );
}
