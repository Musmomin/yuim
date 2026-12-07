import {
  BarChart3,
  BookOpen,
  Briefcase,
  Calculator,
  CalendarDays,
  Inbox,
  ClipboardCheck,
  FilePlus2,
  FileSignature,
  FileText,
  Info,
  LayoutDashboard,
  LineChart,
  PieChart,
  ScrollText,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '../data/types';
import { ACC_VIEWERS } from '../lib/accounting';

const STAFF: Role[] = ['admin', 'menejer', 'komplayens', 'investitsiya', 'yuridik', 'audit'];

// Buxgalterlar — faqat vakolati doirasidagi bo'limlar:
//   bosh buxgalter — barcha moliyaviy bo'limlar (shartnomalar, monitoring, taqsimot, investorlar);
//   hisob-kitoblar buxgalteri — shartnomalar, foyda taqsimoti, investorlar;
//   hisobotlar sverkasi buxgalteri — shartnomalar, monitoring.
const BOSH = 'bosh_buxgalter' as const;
const HISOB = 'buxgalter_hisob' as const;
const HISOBOT = 'buxgalter_hisobot' as const;
const ACC: Role[] = [BOSH, HISOB, HISOBOT];

export const NAV: { to: string; label: string; icon: LucideIcon; roles: Role[] }[] = [
  { to: '/', label: 'Bosh sahifa', icon: LayoutDashboard, roles: [...STAFF, ...ACC, 'investor', 'biznes'] },
  { to: '/vazifalar', label: 'Mening vazifalarim', icon: ClipboardCheck, roles: ['admin', 'menejer', 'komplayens', 'investitsiya', 'yuridik'] },
  { to: '/hujjatlar', label: 'Hujjat aylanishi', icon: Inbox, roles: ['admin', 'menejer', 'komplayens', 'investitsiya', 'yuridik'] },
  { to: '/buxgalteriya', label: 'Buxgalteriya', icon: Calculator, roles: ACC_VIEWERS },
  { to: '/arizalar', label: 'Arizalar', icon: FileText, roles: STAFF },
  { to: '/arizalar/yangi', label: 'Yangi ariza', icon: FilePlus2, roles: ['admin', 'menejer', 'biznes'] },
  { to: '/shartnomalar', label: 'Shartnomalar', icon: FileSignature, roles: [...STAFF, ...ACC, 'investor'] },
  { to: '/monitoring', label: 'Monitoring', icon: LineChart, roles: [...STAFF, BOSH, HISOBOT, 'investor'] },
  { to: '/taqsimot', label: 'Foyda taqsimoti', icon: PieChart, roles: [...STAFF, BOSH, HISOB, 'investor'] },
  { to: '/kalendar', label: 'Kalendar', icon: CalendarDays, roles: [...STAFF, ...ACC, 'investor', 'biznes'] },
  { to: '/statistika', label: 'Ijro statistikasi', icon: BarChart3, roles: STAFF },
  { to: '/investorlar', label: 'Investorlar', icon: Users, roles: ['admin', 'menejer', 'investitsiya', 'audit', BOSH, HISOB] },
  { to: '/siyosat', label: 'Investitsiya siyosati', icon: BookOpen, roles: [...STAFF, ...ACC, 'investor', 'biznes'] },
  { to: '/loyiha', label: 'Loyiha haqida', icon: Info, roles: [...STAFF, ...ACC, 'investor', 'biznes'] },
  { to: '/audit', label: 'Audit jurnali', icon: ScrollText, roles: ['admin', 'audit'] },
];

/** Rol shu sahifani ko'ra oladimi */
export const canOpen = (role: Role | null, path: string) => !!role && !!NAV.find((n) => n.to === path)?.roles.includes(role);

export const BrandIcon = Briefcase;
