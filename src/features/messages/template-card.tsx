import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Card } from '@/components/card';
import { SUGGESTIONS } from '@/lib/suggestions';
import type { SmsTemplate } from '@/lib/types';
import { AddTemplateButton, EditTemplateButton } from './template-dialog';

function TemplateRow({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <li className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0 break-words">
        <p className="font-semibold">{title}</p>
        <p className="whitespace-pre-line text-muted">{text}</p>
      </div>
      {action && <div>{action}</div>}
    </li>
  );
}

/** The templates of the chamber, and examples to start from that it does not have yet. */
export function TemplateCard({ templates, canWrite }: { templates: SmsTemplate[]; canWrite: boolean }) {
  const t = useTranslations('messages');
  const starters = SUGGESTIONS[useLocale()].sms.filter(({ title }) => !templates.some((template) => template.title === title));
  return (
    <>
      <Card title={t('templates')} action={canWrite && <AddTemplateButton />}>
        {templates.length === 0 && <p className="text-muted">{t('templatesEmpty')}</p>}
        <ul className="divide-y divide-line">
          {templates.map((template) => (
            <TemplateRow key={template.id} {...template} action={canWrite && <EditTemplateButton template={template} />} />
          ))}
        </ul>
      </Card>
      {canWrite && starters.length > 0 && (
        <Card title={t('starters')}>
          <ul className="divide-y divide-line">
            {starters.map((start) => (
              <TemplateRow key={start.title} {...start} action={<AddTemplateButton start={start} />} />
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
