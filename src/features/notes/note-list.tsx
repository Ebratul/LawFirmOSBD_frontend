import { NotebookPen, Phone, Users } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import Link from 'next/link';
import { linkClass } from '@/features/auth/auth-heading';
import { useCaseText } from '@/features/cases/case-text';
import { dayToDate } from '@/lib/format';
import type { ContactNote, Me } from '@/lib/types';
import { NoteActions } from './note-dialog';

const ICONS = { CALL: Phone, MEETING: Users, OTHER: NotebookPen };

interface NoteListProps {
  notes: ContactNote[];
  me: Pick<Me, 'user' | 'role'>;
  /** What the page is not already about. */
  show?: 'client' | 'case';
}

export function NoteList({ notes, me, show }: NoteListProps) {
  const t = useTranslations('notes');
  const text = useCaseText();
  const format = useFormatter();
  return (
    <ul className="divide-y divide-line">
      {notes.map((note) => {
        const Icon = ICONS[note.kind];
        const isWriter = note.author?.userId === me.user.id;
        return (
          <li key={note.id} className="grid gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="grid min-w-0 gap-1 break-words">
              <p className="flex flex-wrap items-center gap-x-2 font-medium">
                <Icon aria-hidden className="size-5 text-green" />
                {t(note.kind)} · {format.dateTime(dayToDate(note.happenedOn), { dateStyle: 'medium' })}
              </p>
              {show === 'client' && (
                <p>
                  <Link href={`/clients/${note.client.id}`} className={linkClass}>
                    {note.client.name}
                  </Link>
                </p>
              )}
              {show && note.case && (
                <p className="text-sm">
                  <Link href={`/cases/${note.case.id}`} className={linkClass}>
                    {text.title(note.case)}
                  </Link>
                </p>
              )}
              <p className="whitespace-pre-line">{note.text}</p>
              <p className="text-sm text-muted">{note.author?.name}</p>
            </div>
            {(isWriter || me.role === 'OWNER') && (
              <div>
                <NoteActions note={note} isWriter={isWriter} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
