import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Card } from '@/components/card';
import { linkClass } from '@/features/auth/auth-heading';
import { allows, apiGet, getMe } from '@/lib/api-server';
import type { DocumentRow } from '@/lib/types';
import { UploadButton } from './document-dialogs';
import { DocumentList } from './document-list';

const LIMIT = 50;

type DocumentsCardProps = ({ caseId: string; clientId?: never } | { clientId: string; caseId?: never }) & {
  /** Off for an archived client. */
  canAdd?: boolean;
};

/** Documents of one case, or of one client and all their cases. Nothing for a person who may not see them. */
export async function DocumentsCard({ caseId, clientId, canAdd = true }: DocumentsCardProps) {
  const me = await getMe();
  if (!me.features.includes('DOCUMENTS') || !allows(me, 'document:read')) return null;
  const links = caseId ? { caseId } : { clientId };
  const { data, meta } = await apiGet<DocumentRow[]>(`/documents?${caseId ? `caseId=${caseId}` : `clientId=${clientId}`}&limit=${LIMIT}`);
  const t = await getTranslations('documents');
  const canWrite = allows(me, 'document:write');
  return (
    <Card title={t('title')} action={canWrite && canAdd && <UploadButton {...links} variant="secondary" />}>
      {data.length === 0 && <p className="text-muted">{caseId ? t('caseEmpty') : t('clientEmpty')}</p>}
      <DocumentList documents={data} canWrite={canWrite} showOwner={!caseId} />
      {(meta?.total ?? 0) > LIMIT && (
        <Link href="/documents" className={`${linkClass} mt-4 inline-block`}>
          {t('more')}
        </Link>
      )}
    </Card>
  );
}
