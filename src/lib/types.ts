import type { District } from './districts';

export const ROLES = ['OWNER', 'LAWYER', 'JUNIOR', 'CLERK', 'ACCOUNTANT'] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | 'firm:manage'
  | 'member:read'
  | 'member:manage'
  | 'activity:read'
  | 'subscription:read'
  | 'client:read'
  | 'client:write'
  | 'case:read'
  | 'case:write'
  | 'case:close'
  | 'task:read'
  | 'task:write'
  | 'calendar:read'
  | 'calendar:write'
  | 'document:read'
  | 'document:write'
  | 'fee:read'
  | 'fee:write'
  | 'sms:read'
  | 'sms:send'
  | 'template:write'
  | 'note:read'
  | 'note:write'
  | 'payment:receive'
  | 'report:read';

export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'GRACE' | 'EXPIRED';

export const FEATURE_KEYS = [
  'CLIENTS', 'CASES', 'HEARINGS', 'DOCUMENTS', 'TASKS', 'CALENDAR', 'COMMUNICATION', 'FEES', 'REPORTS',
  'TEAM_MEMBERS', 'STORAGE_MB', 'SMS', 'AI_REQUESTS', 'AI_MESSAGE', 'AI_NOTE', 'AI_CASE_SUMMARY',
  'AI_DOCUMENT_SUMMARY', 'AI_EXTRACTION', 'AI_DOCUMENT_QA',
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];
export type FeatureKind = 'SWITCH' | 'MONTHLY' | 'CAPACITY';

export interface FeatureAccess {
  key: FeatureKey;
  kind: FeatureKind;
  enabled: boolean;
  limit: number | null;
  used: number | null;
  source: 'PLAN' | 'OVERRIDE' | 'SWITCHED_OFF';
}

export interface Entitlements {
  status: SubscriptionStatus;
  plan: { id: string; name: string; monthlyPricePoisha: number } | null;
  periodEnd: string | null;
  graceEndsAt: string | null;
  features: FeatureAccess[];
}

/** A browser where this person is signed in. */
export interface Session {
  id: string;
  userAgent: string | null;
  current: boolean;
  seenAt: string;
  createdAt: string;
}

export interface Me {
  user: { id: string; name: string; phone: string };
  /** A code by SMS when signing in on a new device. */
  twoStep: { enabled: boolean; required: boolean };
  /** `deletionDueAt` is set while the chamber waits to be deleted. */
  firm: { id: string; name: string; deletionDueAt: string | null };
  role: Role;
  permissions: Permission[];
  firms: { id: string; name: string; role: Role }[];
  subscription: { status: SubscriptionStatus; periodEnd: string | null; graceEndsAt: string | null };
  /** Features this firm can use now. */
  features: FeatureKey[];
}

/** One zip file of documents in a copy of the whole chamber. */
export interface ExportPart {
  part: number;
  files: number;
  bytes: number;
}

export interface Member {
  id: string;
  userId: string;
  name: string;
  phone: string;
  role: Role;
  status: 'ACTIVE' | 'DISABLED';
  joinedAt: string;
}

/** A team member, where only the name matters. */
export interface Person {
  userId: string;
  name: string;
}

export interface Invitation {
  id: string;
  phone: string;
  role: Role;
  expiresAt: string;
}

export interface InvitationPreview {
  firmName: string;
  role: Role;
  phone: string;
  hasAccount: boolean;
}

export type ActivityAction =
  | 'firm.created'
  | 'firm.renamed'
  | 'firm.exported'
  | 'firm.deletion_requested'
  | 'firm.deletion_cancelled'
  | 'member.joined'
  | 'member.role_changed'
  | 'member.disabled'
  | 'member.enabled'
  | 'invitation.sent'
  | 'invitation.revoked'
  | 'client.created'
  | 'client.updated'
  | 'client.archived'
  | 'client.restored'
  | 'case.created'
  | 'case.updated'
  | 'case.closed'
  | 'case.reopened'
  | 'hearing.scheduled'
  | 'hearing.rescheduled'
  | 'hearing.recorded'
  | 'hearing.corrected'
  | 'task.created'
  | 'task.updated'
  | 'task.done'
  | 'task.cancelled'
  | 'task.reopened'
  | 'appointment.created'
  | 'appointment.updated'
  | 'appointment.cancelled'
  | 'document.uploaded'
  | 'document.updated'
  | 'document.archived'
  | 'document.restored'
  | 'fee.added'
  | 'fee.updated'
  | 'fee.cancelled'
  | 'payment.received'
  | 'payment.cancelled'
  | 'reminders.on'
  | 'reminders.off'
  | 'sms.sent'
  | 'template.saved'
  | 'template.removed'
  | 'note.added'
  | 'note.updated'
  | 'note.removed';

export interface Activity {
  id: string;
  action: ActivityAction;
  entityType: string;
  entityId: string;
  metadata: Record<string, string>;
  createdAt: string;
  actor: { id: string; name: string };
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
}

export interface Admin {
  id: string;
  name: string;
  phone: string;
}

export interface AdminFirmRow {
  id: string;
  name: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
  memberCount: number;
  planName: string | null;
  periodEnd: string | null;
  subscriptionStatus: SubscriptionStatus;
}

export interface AdminFirm {
  id: string;
  name: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
  deletionDueAt: string | null;
  owners: { name: string; phone: string }[];
  overrides: { featureKey: FeatureKey; enabled: boolean; limit: number | null; expiresAt: string | null; reason: string }[];
  entitlements: Entitlements;
}

/** What visitors see before signing up. */
export interface Offer {
  trial: { days: number; features: { key: FeatureKey; limit: number | null }[] };
  graceDays: number;
  plans: { name: string; monthlyPricePoisha: number; features: { key: FeatureKey; limit: number | null }[] }[];
}

export interface Plan {
  id: string;
  name: string;
  monthlyPricePoisha: number;
  isActive: boolean;
  isTrial: boolean;
  firmCount: number;
  features: { key: FeatureKey; limit: number | null }[];
}

export interface Feature {
  key: FeatureKey;
  kind: FeatureKind;
  isActive: boolean;
}

export interface Overview {
  firms: { total: number; trial: number; active: number; grace: number; expired: number; suspended: number };
  expectedMonthlyPoisha: number;
  usage: { sms: number; aiRequests: number };
  endingSoon: { id: string; name: string; planName: string; periodEnd: string }[];
}

export type AdminAction =
  | 'admin.signed_in'
  | 'firm.suspended'
  | 'firm.activated'
  | 'subscription.changed'
  | 'override.set'
  | 'override.removed'
  | 'feature.switched_on'
  | 'feature.switched_off'
  | 'plan.created'
  | 'plan.updated';

export interface Audit {
  id: string;
  action: AdminAction;
  metadata: Record<string, string>;
  createdAt: string;
  firmId: string | null;
  admin: { id: string; name: string };
}

export interface ClientRow {
  id: string;
  type: 'INDIVIDUAL' | 'ORGANIZATION';
  name: string;
  phone: string | null;
  openCaseCount: number;
}

export interface Client {
  id: string;
  type: ClientRow['type'];
  name: string;
  phone: string | null;
  contactName: string | null;
  address: string | null;
  /** Nothing is sent to this client without it. */
  smsAllowed: boolean;
  note: string | null;
  archivedAt: string | null;
}

export const CASE_CATEGORIES = ['CIVIL', 'CRIMINAL', 'FAMILY', 'WRIT', 'LABOUR', 'REVENUE', 'OTHER'] as const;
export const PARTY_ROLES = [
  'PLAINTIFF', 'DEFENDANT', 'COMPLAINANT', 'ACCUSED', 'PETITIONER', 'RESPONDENT', 'APPELLANT',
] as const;
export const COURT_LEVELS = [
  'JUDGE_COURT', 'MAGISTRATE_COURT', 'TRIBUNAL', 'HIGH_COURT_DIVISION', 'APPELLATE_DIVISION',
] as const;
export const CASE_OUTCOMES = ['WON', 'LOST', 'SETTLED', 'WITHDRAWN', 'OTHER'] as const;

/** Enough to recognise a case in a list. */
export interface CaseSummary {
  id: string;
  clientRole: (typeof PARTY_ROLES)[number];
  opposingParty: string;
  category: (typeof CASE_CATEGORIES)[number];
  caseType: string | null;
  number: string | null;
  year: number | null;
  courtLevel: (typeof COURT_LEVELS)[number];
  courtName: string | null;
  district: District | null;
  status: 'OPEN' | 'CLOSED';
  client: { id: string; name: string };
  responsible: Person | null;
}

export interface CaseRow extends CaseSummary {
  /** Dates of hearings are plain days, "YYYY-MM-DD". */
  nextHearing: { id: string; date: string; purpose: string } | null;
}

export interface CaseDetail extends CaseRow {
  client: { id: string; name: string; phone: string | null; contactName: string | null; smsAllowed: boolean };
  lawSections: string | null;
  filedOn: string | null;
  note: string | null;
  outcome: (typeof CASE_OUTCOMES)[number] | null;
  closedOn: string | null;
  closingNote: string | null;
}

export interface Hearing {
  id: string;
  date: string;
  purpose: string;
  status: 'SCHEDULED' | 'HELD' | 'ADJOURNED' | 'CANCELLED';
  result: string | null;
}

export interface HearingRow extends Hearing {
  case: CaseSummary;
}

export interface Task {
  id: string;
  title: string;
  note: string | null;
  /** A plain day, "YYYY-MM-DD". */
  dueOn: string | null;
  urgent: boolean;
  status: 'TODO' | 'DONE' | 'CANCELLED';
  finishedAt: string | null;
  assignee: Person | null;
  case: CaseSummary | null;
}

export interface Appointment {
  id: string;
  title: string;
  date: string;
  /** "HH:MM" in Dhaka, 24 hours. */
  startTime: string;
  endTime: string | null;
  place: string | null;
  note: string | null;
  client: { id: string; name: string; phone: string | null } | null;
  case: CaseSummary | null;
  member: Person | null;
}

export interface CalendarDay {
  date: string;
  hearings: number;
  appointments: number;
  tasks: number;
}

export const DOCUMENT_CATEGORIES = [
  'VAKALATNAMA', 'PLEADING', 'PETITION', 'ORDER', 'EVIDENCE', 'DEED', 'IDENTITY', 'LETTER', 'OTHER',
] as const;

export interface DocumentRow {
  id: string;
  title: string;
  category: (typeof DOCUMENT_CATEGORIES)[number];
  fileName: string;
  /** In bytes. */
  size: number;
  /** The browser can show it. Word files are downloaded. */
  canPreview: boolean;
  archivedAt: string | null;
  createdAt: string;
  case: CaseSummary | null;
  client: { id: string; name: string } | null;
  uploadedBy: Person | null;
}

export const PAYMENT_METHODS = ['CASH', 'BKASH', 'NAGAD', 'BANK', 'CHEQUE', 'OTHER'] as const;

/** Money belongs to a case, or to a client when there is no case. */
interface Account {
  case: CaseSummary | null;
  client: { id: string; name: string } | null;
}

export interface Fee extends Account {
  id: string;
  title: string;
  amountPoisha: number;
  /** A plain day, "YYYY-MM-DD". */
  agreedOn: string;
}

export interface FeeTotals {
  agreedPoisha: number;
  paidPoisha: number;
  duePoisha: number;
  paidTodayPoisha: number;
  paidThisMonthPoisha: number;
}

/** A case or client that still owes money. The client is always given, also for a case. */
export interface Due {
  case: CaseSummary | null;
  client: { id: string; name: string; phone: string | null };
  agreedPoisha: number;
  paidPoisha: number;
  duePoisha: number;
}

export interface Payment extends Account {
  id: string;
  receiptNo: number;
  amountPoisha: number;
  /** What was still due just after this payment. */
  duePoisha: number;
  paidOn: string;
  method: (typeof PAYMENT_METHODS)[number];
  reference: string | null;
  payerName: string;
  receivedBy: Person | null;
  cancelled: { reason: string; at: string; by: Person | null } | null;
}

export interface ReminderSettings {
  enabled: boolean;
  sms: { enabled: boolean; used: number; limit: number | null };
  /** What a client will read, with a made-up case. */
  sample: string;
  /** How much of the monthly limit one such message takes. */
  sampleParts: number;
}

export type SmsStatus = 'SENDING' | 'SENT' | 'FAILED' | 'UNKNOWN';

/** A hearing of tomorrow. */
export interface Reminder {
  id: string;
  state: SmsStatus | 'WAITING' | 'OFF' | 'NO_PHONE' | 'NOT_ALLOWED' | 'TOO_LATE';
  case: CaseSummary & { client: { phone: string | null } };
}

export interface SmsMessage {
  id: string;
  phone: string;
  text: string;
  status: SmsStatus;
  createdAt: string;
  /** Null when a person sent it. */
  hearingDate: string | null;
  client: { id: string; name: string };
  case: CaseSummary | null;
  /** Null for a reminder, which goes by itself. */
  sentBy: Person | null;
}

/** Ready text for an SMS, with open places such as {name}. See `src/lib/sms.ts`. */
export interface SmsTemplate {
  id: string;
  title: string;
  text: string;
}

export const NOTE_KINDS = ['CALL', 'MEETING', 'OTHER'] as const;

/** What was said on the phone or in a meeting. */
export interface ContactNote {
  id: string;
  kind: (typeof NOTE_KINDS)[number];
  happenedOn: string;
  text: string;
  client: { id: string; name: string };
  case: CaseSummary | null;
  author: Person | null;
}

export interface MonthSummary {
  /** "YYYY-MM" */
  month: string;
  /** Null when the firm does not have cases in its plan. */
  work: {
    /** Null when the firm does not have hearings in its plan. */
    hearings: { held: number; adjourned: number; noResult: number; upcoming: number } | null;
    casesAdded: number;
    clientsAdded: number;
    casesClosed: number;
    outcomes: { outcome: (typeof CASE_OUTCOMES)[number]; count: number }[];
  } | null;
  /** Null for a person who does not keep the accounts. */
  money: {
    receivedPoisha: number;
    agreedPoisha: number;
    methods: { method: (typeof PAYMENT_METHODS)[number]; count: number; amountPoisha: number }[];
    receivers: { person: Person; count: number; amountPoisha: number }[];
  } | null;
}

export interface MonthReport {
  current: MonthSummary;
  previous: MonthSummary;
}

/** Open cases as they are now. A null person means that nobody is responsible. */
export interface OpenCases {
  total: number;
  categories: { category: (typeof CASE_CATEGORIES)[number]; count: number }[];
  courtLevels: { courtLevel: (typeof COURT_LEVELS)[number]; count: number }[];
  responsible: { person: Person | null; count: number }[];
}
