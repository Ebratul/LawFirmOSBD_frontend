import {
  Building2, CalendarDays, ChartColumn, CreditCard, FolderOpen, Gavel, History, Layers, LayoutDashboard, ListChecks,
  MessagesSquare, Scale, ShieldCheck, Sparkles, ToggleRight, UserCog, Users, Wallet, type LucideIcon,
} from 'lucide-react';
import type { FeatureKey, Permission } from '@/lib/types';

/** Menu entries that are sold as a feature, with the feature that unlocks each. */
export const SECTIONS = {
  clients: 'CLIENTS',
  cases: 'CASES',
  hearings: 'HEARINGS',
  documents: 'DOCUMENTS',
  tasks: 'TASKS',
  calendar: 'CALENDAR',
  communication: 'COMMUNICATION',
  fees: 'FEES',
  reports: 'REPORTS',
  ai: 'AI_REQUESTS',
} as const satisfies Record<string, FeatureKey>;
export type Section = keyof typeof SECTIONS;

/** Sections that are not built yet. */
export const UPCOMING: readonly Section[] = ['ai'];

type ItemKey =
  | Section
  | 'dashboard' | 'team' | 'settings' | 'subscription'
  | 'adminOverview' | 'adminFirms' | 'adminPlans' | 'adminFeatures' | 'adminAudit';

interface NavItem {
  key: ItemKey;
  href: string;
  icon: LucideIcon;
  /** Shows a lock when the firm does not have it. */
  feature?: FeatureKey;
  /** Left out of the menu for a person who may not open it. */
  permission?: Permission;
}

interface NavGroup {
  group?: 'casesGroup' | 'dailyGroup' | 'firmGroup' | 'accountGroup';
  items: NavItem[];
}

const section = (key: Section, icon: LucideIcon): NavItem => ({ key, icon, href: `/${key}`, feature: SECTIONS[key] });

const APP_NAV: NavGroup[] = [
  { items: [{ key: 'dashboard', href: '/dashboard', icon: LayoutDashboard }] },
  {
    group: 'casesGroup',
    items: [section('clients', Users), section('cases', Scale), section('hearings', Gavel), { ...section('documents', FolderOpen), permission: 'document:read' }],
  },
  {
    group: 'dailyGroup',
    items: [section('tasks', ListChecks), section('calendar', CalendarDays), { ...section('communication', MessagesSquare), permission: 'sms:read' }],
  },
  {
    group: 'firmGroup',
    items: [
      { ...section('fees', Wallet), permission: 'payment:receive' },
      { key: 'team', href: '/team', icon: UserCog },
      { ...section('reports', ChartColumn), permission: 'report:read' },
      section('ai', Sparkles),
    ],
  },
  {
    group: 'accountGroup',
    items: [
      { key: 'settings', href: '/settings', icon: ShieldCheck },
      { key: 'subscription', href: '/subscription', icon: CreditCard },
    ],
  },
];

const ADMIN_NAV: NavGroup[] = [
  {
    items: [
      { key: 'adminOverview', href: '/admin', icon: LayoutDashboard },
      { key: 'adminFirms', href: '/admin/firms', icon: Building2 },
      { key: 'adminPlans', href: '/admin/plans', icon: Layers },
      { key: 'adminFeatures', href: '/admin/features', icon: ToggleRight },
      { key: 'adminAudit', href: '/admin/audit', icon: History },
    ],
  },
];

export const NAV = { app: APP_NAV, admin: ADMIN_NAV };
export type Area = keyof typeof NAV;
