import {
  Building2, CalendarDays, ChartColumn, CreditCard, FolderOpen, Gavel, History, Layers, LayoutDashboard, ListChecks,
  MessagesSquare, Scale, ShieldCheck, Sparkles, ToggleRight, UserCog, Users, Wallet, type LucideIcon,
} from 'lucide-react';
import type { FeatureKey } from '@/lib/types';

/** Menu entries whose module is not built yet, with the feature that unlocks each. */
export const UPCOMING = {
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
export type UpcomingModule = keyof typeof UPCOMING;

type ItemKey =
  | UpcomingModule
  | 'dashboard' | 'team' | 'settings' | 'subscription'
  | 'adminOverview' | 'adminFirms' | 'adminPlans' | 'adminFeatures' | 'adminAudit';

interface NavItem {
  key: ItemKey;
  href: string;
  icon: LucideIcon;
  /** Shows a lock when the firm does not have it. */
  feature?: FeatureKey;
}

interface NavGroup {
  group?: 'casesGroup' | 'dailyGroup' | 'firmGroup' | 'accountGroup';
  items: NavItem[];
}

const upcoming = (key: UpcomingModule, icon: LucideIcon): NavItem => ({ key, icon, href: `/${key}`, feature: UPCOMING[key] });

const APP_NAV: NavGroup[] = [
  { items: [{ key: 'dashboard', href: '/dashboard', icon: LayoutDashboard }] },
  {
    group: 'casesGroup',
    items: [upcoming('clients', Users), upcoming('cases', Scale), upcoming('hearings', Gavel), upcoming('documents', FolderOpen)],
  },
  {
    group: 'dailyGroup',
    items: [upcoming('tasks', ListChecks), upcoming('calendar', CalendarDays), upcoming('communication', MessagesSquare)],
  },
  {
    group: 'firmGroup',
    items: [
      upcoming('fees', Wallet),
      { key: 'team', href: '/team', icon: UserCog },
      upcoming('reports', ChartColumn),
      upcoming('ai', Sparkles),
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
