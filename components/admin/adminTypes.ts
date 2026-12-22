import type { LucideIcon } from 'lucide-react';
import {
  CalendarRange,
  Inbox,
  LayoutDashboard,
  Users,
  Wallet,
} from 'lucide-react';
import type { LeadStatus, LeadType } from '@/types/database';

export type AdminSectionId =
  | 'overview'
  | 'leads'
  | 'profiles'
  | 'assignments'
  | 'payments';

export type AdminModuleId = Exclude<AdminSectionId, 'overview'>;

export interface AdminModuleMeta {
  id: AdminModuleId;
  name: string;
  shortName: string;
  description: string;
  status: 'En preparación' | 'Próximamente' | 'Listo';
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

export const ADMIN_NAV_ITEMS: Array<{
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
}> = [
  {
    id: 'overview',
    label: 'Resumen general',
    icon: LayoutDashboard,
  },
  {
    id: 'leads',
    label: 'Gestión de solicitudes (leads)',
    icon: Inbox,
  },
  {
    id: 'profiles',
    label: 'Directorio de perfiles',
    icon: Users,
  },
  {
    id: 'assignments',
    label: 'Asignaciones mensuales',
    icon: CalendarRange,
  },
  {
    id: 'payments',
    label: 'Ingresos y pagos',
    icon: Wallet,
  },
];

export const ADMIN_MODULES: AdminModuleMeta[] = [
  {
    id: 'leads',
    name: 'Gestión de solicitudes (leads)',
    shortName: 'Leads',
    description:
      'Seguimiento de leads de estudiantes y postulaciones docentes.',
    status: 'Listo',
    icon: Inbox,
    iconBg: 'bg-[#FDEFE4]',
    iconColor: 'text-[#F45B35]',
  },
  {
    id: 'profiles',
    name: 'Directorio de perfiles',
    shortName: 'Perfiles',
    description: 'Altas, estados y tarifas por hora de profesores y alumnos.',
    status: 'Listo',
    icon: Users,
    iconBg: 'bg-[#C8F34A]/45',
    iconColor: 'text-[#111111]',
  },
  {
    id: 'assignments',
    name: 'Asignaciones mensuales',
    shortName: 'Asignaciones',
    description: 'Vínculo entre estudiante, profesor, plan y día de cobro.',
    status: 'Listo',
    icon: CalendarRange,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-[#252263]',
  },
  {
    id: 'payments',
    name: 'Ingresos y pagos',
    shortName: 'Pagos',
    description:
      'Balance mensual entre cobros de estudiantes y pagos docentes.',
    status: 'Listo',
    icon: Wallet,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-700',
  },
];

export function isAdminSectionId(value: string | null): value is AdminSectionId {
  return (
    value === 'overview' ||
    value === 'leads' ||
    value === 'profiles' ||
    value === 'assignments' ||
    value === 'payments'
  );
}

export function getModuleStatusBadgeClass(
  status: AdminModuleMeta['status']
): string {
  switch (status) {
    case 'Listo':
      return 'bg-[#C8F34A] text-[#111111]';
    case 'En preparación':
      return 'bg-amber-100 text-amber-900';
    case 'Próximamente':
      return 'bg-[#FDEFE4] text-[#F45B35]';
  }
}

export function getLeadTypeLabel(type: LeadType): string {
  return type === 'student' ? 'Estudiante' : 'Profesor';
}

export const LEAD_STATUS_OPTIONS: Array<{
  value: LeadStatus;
  label: string;
}> = [
  { value: 'new', label: 'Pendiente' },
  { value: 'contacted', label: 'Contactado' },
  { value: 'approved', label: 'Convertido' },
  { value: 'rejected', label: 'Descartado' },
];

export function normalizeLeadStatus(status: string): LeadStatus {
  switch (status) {
    case 'new':
    case 'pending':
      return 'new';
    case 'contacted':
      return 'contacted';
    case 'approved':
    case 'converted':
      return 'approved';
    case 'rejected':
      return 'rejected';
    default:
      return 'new';
  }
}

export function getLeadStatusMeta(status: LeadStatus | string): {
  label: string;
  badgeClass: string;
  selectClass: string;
} {
  switch (normalizeLeadStatus(String(status))) {
    case 'new':
      return {
        label: 'Pendiente',
        badgeClass: 'bg-[#FDEFE4] text-[#F45B35]',
        selectClass:
          'border-[#F45B35]/25 bg-[#FDEFE4] text-[#D84622] focus:ring-[#F45B35]/30',
      };
    case 'contacted':
      return {
        label: 'Contactado',
        badgeClass: 'bg-amber-100 text-amber-900',
        selectClass:
          'border-amber-200 bg-amber-50 text-amber-900 focus:ring-amber-300/50',
      };
    case 'approved':
      return {
        label: 'Convertido',
        badgeClass: 'bg-[#C8F34A] text-[#111111]',
        selectClass:
          'border-[#a8d428] bg-[#C8F34A]/80 text-[#111111] focus:ring-[#8db818]/40',
      };
    case 'rejected':
      return {
        label: 'Descartado',
        badgeClass: 'bg-slate-100 text-[#5B616E]',
        selectClass:
          'border-slate-200 bg-slate-100 text-[#5B616E] focus:ring-slate-300/60',
      };
  }
}

export function getProfileStatusMeta(status: 'active' | 'inactive' | 'pending'): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'active':
      return {
        label: 'Activo',
        badgeClass: 'bg-[#C8F34A] text-[#111111]',
      };
    case 'inactive':
      return {
        label: 'Inactivo',
        badgeClass: 'bg-slate-100 text-[#5B616E]',
      };
    case 'pending':
      return {
        label: 'Pendiente',
        badgeClass: 'bg-amber-100 text-amber-900',
      };
  }
}

export function getProfileRoleBadgeMeta(role: 'admin' | 'teacher' | 'student'): {
  label: string;
  badgeClass: string;
} {
  switch (role) {
    case 'teacher':
      return {
        label: 'Profesor',
        badgeClass: 'bg-indigo-50 text-[#252263]',
      };
    case 'student':
      return {
        label: 'Estudiante',
        badgeClass: 'bg-[#FDEFE4] text-[#F45B35]',
      };
    case 'admin':
      return {
        label: 'Admin',
        badgeClass: 'bg-[#111111] text-white',
      };
  }
}

export const ASSIGNMENT_STATUS_OPTIONS: Array<{
  value: 'active' | 'paused' | 'pending_payment';
  label: string;
}> = [
  { value: 'active', label: 'Activa' },
  { value: 'paused', label: 'Pausada' },
  { value: 'pending_payment', label: 'Pago pendiente' },
];

export function getAssignmentStatusMeta(
  status: 'active' | 'paused' | 'pending_payment'
): {
  label: string;
  badgeClass: string;
  selectClass: string;
} {
  switch (status) {
    case 'active':
      return {
        label: 'Activa',
        badgeClass: 'bg-[#C8F34A] text-[#111111]',
        selectClass:
          'border-[#a8d428] bg-[#C8F34A]/80 text-[#111111] focus:ring-[#8db818]/40',
      };
    case 'paused':
      return {
        label: 'Pausada',
        badgeClass: 'bg-slate-100 text-[#5B616E]',
        selectClass:
          'border-slate-200 bg-slate-100 text-[#5B616E] focus:ring-slate-300/60',
      };
    case 'pending_payment':
      return {
        label: 'Pago pendiente',
        badgeClass: 'bg-[#FDEFE4] text-[#F45B35]',
        selectClass:
          'border-[#F45B35]/25 bg-[#FDEFE4] text-[#D84622] focus:ring-[#F45B35]/30',
      };
  }
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getCurrentMonthLabel(): string {
  return formatMonthLabel(getCurrentMonthKey());
}

export function formatMonthLabel(monthKey: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(monthKey);
  if (!match) return monthKey;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const date = new Date(year, monthIndex, 1);
  if (Number.isNaN(date.getTime())) return monthKey;
  const formatted = new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export const PAYMENT_STATUS_OPTIONS: Array<{
  value: 'pending' | 'paid';
  label: string;
}> = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'paid', label: 'Pagado' },
];

export function getPaymentStatusMeta(status: 'pending' | 'paid'): {
  label: string;
  badgeClass: string;
} {
  return status === 'paid'
    ? { label: 'Pagado', badgeClass: 'bg-[#C8F34A] text-[#111111]' }
    : { label: 'Pendiente', badgeClass: 'bg-[#FDEFE4] text-[#F45B35]' };
}

export function getPaymentTypeMeta(type: 'student_income' | 'teacher_payout'): {
  label: string;
  shortLabel: string;
  badgeClass: string;
} {
  return type === 'student_income'
    ? {
        label: 'Cobro de estudiante',
        shortLabel: 'Cobro',
        badgeClass: 'bg-emerald-50 text-emerald-700',
      }
    : {
        label: 'Pago a profesor',
        shortLabel: 'Pago',
        badgeClass: 'bg-indigo-50 text-[#252263]',
      };
}

export interface MonthlyPaymentStats {
  incomeTotal: number;
  incomePaid: number;
  incomePending: number;
  payoutTotal: number;
  payoutPaid: number;
  payoutPending: number;
  netBalance: number;
  pendingCount: number;
  pendingAmount: number;
}

export function computeMonthlyPaymentStats(
  rows: ReadonlyArray<{
    type: 'student_income' | 'teacher_payout';
    amount: number;
    status: 'paid' | 'pending';
  }>
): MonthlyPaymentStats {
  let incomePaid = 0;
  let incomePending = 0;
  let payoutPaid = 0;
  let payoutPending = 0;
  let pendingCount = 0;

  for (const row of rows) {
    const amount = Number(row.amount) || 0;
    if (row.type === 'student_income') {
      if (row.status === 'paid') {
        incomePaid += amount;
      } else {
        incomePending += amount;
        pendingCount += 1;
      }
    } else if (row.status === 'paid') {
      payoutPaid += amount;
    } else {
      payoutPending += amount;
      pendingCount += 1;
    }
  }

  const incomeTotal = incomePaid + incomePending;
  const payoutTotal = payoutPaid + payoutPending;

  return {
    incomeTotal,
    incomePaid,
    incomePending,
    payoutTotal,
    payoutPaid,
    payoutPending,
    netBalance: incomeTotal - payoutTotal,
    pendingCount,
    pendingAmount: incomePending + payoutPending,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function getSafeExternalUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function getWhatsAppHref(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}`;
}
