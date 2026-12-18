import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { Card, PageHeader } from '@/components/card';
import { linkClass } from '@/features/auth/auth-heading';
import { allows, getMe } from '@/lib/api-server';
import { SECTIONS, type Section } from './nav-items';

/**
 * What to show instead of a section the firm does not have, or undefined when it is open.
 * Call it before reading the section's data. The API refuses a locked feature in any case.
 */
export async function lockedSection(section: Section): Promise<ReactElement | undefined> {
  const me = await getMe();
  if (me.features.includes(SECTIONS[section])) return undefined;
  const t = await getTranslations('upcoming');
  const ts = await getTranslations('subscription');
  const name = (await getTranslations('nav'))(section);
  const canSeePlan = allows(me, 'subscription:read');
  return (
    <>
      <PageHeader title={name} />
      <Card title={t('lockedTitle')}>
        <p className="text-muted">{canSeePlan ? t('lockedOwnerText', { module: name }) : t('lockedText', { module: name })}</p>
        {canSeePlan && (
          <Link href="/subscription" className={linkClass}>
            {ts('bannerLink')}
          </Link>
        )}
      </Card>
    </>
  );
}
