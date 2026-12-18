import { Gavel, Handshake, ListChecks } from 'lucide-react';

/** What a calendar day can hold. Red is kept for things that are late. */
export const KINDS = {
  hearings: { icon: Gavel, className: 'text-green' },
  appointments: { icon: Handshake, className: 'text-gold-text' },
  tasks: { icon: ListChecks, className: 'text-ink' },
} as const;
export type Kind = keyof typeof KINDS;
export const KIND_KEYS: readonly Kind[] = ['hearings', 'appointments', 'tasks'];
