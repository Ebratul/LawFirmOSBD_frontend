export const ROLES = ['OWNER', 'LAWYER', 'JUNIOR', 'CLERK', 'ACCOUNTANT'] as const;
export type Role = (typeof ROLES)[number];

export type Permission = 'firm:manage' | 'member:read' | 'member:manage' | 'activity:read';

export interface Me {
  user: { id: string; name: string; phone: string };
  firm: { id: string; name: string };
  role: Role;
  permissions: Permission[];
  firms: { id: string; name: string; role: Role }[];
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
