import { getFormatter, getTranslations } from 'next-intl/server';
import { Notice } from '@/components/status';
import { allows } from '@/lib/api-server';
import type { Me } from '@/lib/types';
import { KeepFirm } from './deletion';

/** Shown to everyone above every page while the chamber waits to be deleted. */
export async function DeletionBanner({ me }: { me: Me }) {
  if (!me.firm.deletionDueAt) return null;
  const t = await getTranslations('settings');
  const format = await getFormatter();
  const date = format.dateTime(new Date(me.firm.deletionDueAt), { dateStyle: 'long' });
  const owner = allows(me, 'firm:manage');
  return (
    <div className="grid justify-items-start gap-3 print:hidden">
      <div className="w-full">
        <Notice tone="danger">{owner ? t('deletePending', { date }) : t('deletePendingMember', { date })}</Notice>
      </div>
      {owner && <KeepFirm />}
    </div>
  );
}
