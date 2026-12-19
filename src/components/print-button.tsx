'use client';

import { Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from './button';

export function PrintButton() {
  const t = useTranslations('common');
  return (
    <Button icon={Printer} onClick={() => window.print()}>
      {t('print')}
    </Button>
  );
}
