import {
  CalendarDays, ChartColumn, CreditCard, FolderOpen, Gavel, LayoutDashboard, ListChecks,
  MessagesSquare, Scale, ShieldCheck, Sparkles, UserCog, Users, Wallet, type LucideIcon,
} from 'lucide-react';

/** Menu entries whose module is not built yet. Each opens the "being built" page. */
export const UPCOMING = [
  'clients', 'cases', 'hearings', 'documents', 'tasks', 'calendar',
  'communication', 'fees', 'reports', 'ai', 'subscription',
] as const;
export type UpcomingModule = (typeof UPCOMING)[number];

type ItemKey = UpcomingModule | 'dashboard' | 'team' | 'settings';
type GroupKey = 'casesGroup' | 'dailyGroup' | 'firmGroup' | 'accountGroup';

export const NAV: { group?: GroupKey; items: { key: ItemKey; icon: LucideIcon }[] }[] = [
  { items: [{ key: 'dashboard', icon: LayoutDashboard }] },
  {
    group: 'casesGroup',
    items: [
      { key: 'clients', icon: Users },
      { key: 'cases', icon: Scale },
      { key: 'hearings', icon: Gavel },
      { key: 'documents', icon: FolderOpen },
    ],
  },
  {
    group: 'dailyGroup',
    items: [
      { key: 'tasks', icon: ListChecks },
      { key: 'calendar', icon: CalendarDays },
      { key: 'communication', icon: MessagesSquare },
    ],
  },
  {
    group: 'firmGroup',
    items: [
      { key: 'fees', icon: Wallet },
      { key: 'team', icon: UserCog },
      { key: 'reports', icon: ChartColumn },
      { key: 'ai', icon: Sparkles },
    ],
  },
  {
    group: 'accountGroup',
    items: [
      { key: 'settings', icon: ShieldCheck },
      { key: 'subscription', icon: CreditCard },
    ],
  },
];
