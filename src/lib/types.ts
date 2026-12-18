export const ROLES = ['OWNER', 'LAWYER', 'JUNIOR', 'CLERK', 'ACCOUNTANT'] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | 'firm:manage'
  | 'member:read'
  | 'member:manage'
  | 'activity:read'
  | 'subscription:read';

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

export interface Me {
  user: { id: string; name: string; phone: string };
  firm: { id: string; name: string };
  role: Role;
  permissions: Permission[];
  firms: { id: string; name: string; role: Role }[];
  subscription: { status: SubscriptionStatus; periodEnd: string | null; graceEndsAt: string | null };
  /** Features this firm can use now. */
  features: FeatureKey[];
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
  | 'member.joined'
  | 'member.role_changed'
  | 'member.disabled'
  | 'member.enabled'
  | 'invitation.sent'
  | 'invitation.revoked';

export interface Activity {
  id: string;
  action: ActivityAction;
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
  owners: { name: string; phone: string }[];
  overrides: { featureKey: FeatureKey; enabled: boolean; limit: number | null; expiresAt: string | null; reason: string }[];
  entitlements: Entitlements;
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
