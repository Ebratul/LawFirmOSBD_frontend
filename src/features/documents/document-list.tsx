import { Download, FileText, Image as ImageIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import Link from 'next/link';
import { buttonClass } from '@/components/button';
import { linkClass } from '@/features/auth/auth-heading';
import { useCaseText } from '@/features/cases/case-text';
import type { DocumentRow } from '@/lib/types';
import { DocumentActions } from './document-dialogs';

interface DocumentListProps {
  documents: DocumentRow[];
  canWrite: boolean;
  /** Off on the page of the case or client itself. */
  showOwner?: boolean;
}

export function DocumentList({ documents, canWrite, showOwner = true }: DocumentListProps) {
  const t = useTranslations('documents');
  const tk = useTranslations('documentCategories');
  const text = useCaseText();
  const format = useFormatter();
  const size = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${format.number(Math.ceil(bytes / 1024))} KB`
      : `${format.number(bytes / 1024 / 1024, { maximumFractionDigits: 1 })} MB`;
  return (
    <ul className="@container divide-y divide-line">
      {documents.map((document) => {
        const href = `/api/v1/documents/${document.id}/file`;
        const Icon = /\.(jpe?g|png)$/i.test(document.fileName) ? ImageIcon : FileText;
        return (
          <li key={document.id} className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 @md:grid-cols-[minmax(0,1fr)_auto] @md:items-center">
            <div className="grid min-w-0 grid-cols-[20px_minmax(0,1fr)] gap-x-3 gap-y-1">
              <Icon aria-hidden className="mt-0.5 size-5 text-green" />
              {/* A plain link: the address leads to the storage, not to a page of this site. */}
              <a href={document.canPreview ? href : `${href}?download=true`} target="_blank" rel="noopener" className="font-semibold break-words text-green hover:underline">
                {document.title}
                <span className="sr-only"> ({document.canPreview ? t('newTab') : t('download')})</span>
              </a>
              <div className="col-start-2 grid gap-1">
                <p className="text-sm text-muted">
                  {tk(document.category)} · {size(document.size)} · {format.dateTime(new Date(document.createdAt), { dateStyle: 'medium' })}
                  {document.uploadedBy && ` · ${document.uploadedBy.name}`}
                </p>
                {showOwner && document.case && (
                  <Link href={`/cases/${document.case.id}`} className={linkClass}>
                    {text.title(document.case)}
                  </Link>
                )}
                {showOwner && document.client && (
                  <Link href={`/clients/${document.client.id}`} className={linkClass}>
                    {document.client.name}
                  </Link>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`${href}?download=true`} aria-label={t('downloadLabel', { title: document.title })} className={`${buttonClass('secondary')} px-3`}>
                <Download aria-hidden className="size-5" />
              </a>
              {canWrite && <DocumentActions document={document} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
