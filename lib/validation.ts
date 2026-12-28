import type { UserRole } from '@/types/database';

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'teacher':
      return '/teacher';
    case 'student':
      return '/student';
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'Administrador';
    case 'teacher':
      return 'Profesor';
    case 'student':
      return 'Estudiante';
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export const GOAL_MAX_LENGTH = 300;
export const AVAILABILITY_MAX_LENGTH = 300;

export interface CountryDialCodeOption {
  iso: string;
  label: string;
  dialCode: string;
  shortLabel: string;
}

export const DEFAULT_COUNTRY_ISO = 'DO';

export const COUNTRY_DIAL_CODES: readonly CountryDialCodeOption[] = [
  { iso: 'DO', label: 'República Dominicana', dialCode: '+1', shortLabel: 'RD +1' },
  { iso: 'US', label: 'Estados Unidos / Canadá', dialCode: '+1', shortLabel: 'US +1' },
  { iso: 'ES', label: 'España', dialCode: '+34', shortLabel: 'ES +34' },
  { iso: 'MX', label: 'México', dialCode: '+52', shortLabel: 'MX +52' },
  { iso: 'CO', label: 'Colombia', dialCode: '+57', shortLabel: 'CO +57' },
  { iso: 'AR', label: 'Argentina', dialCode: '+54', shortLabel: 'AR +54' },
  { iso: 'CL', label: 'Chile', dialCode: '+56', shortLabel: 'CL +56' },
  { iso: 'PE', label: 'Perú', dialCode: '+51', shortLabel: 'PE +51' },
  { iso: 'VE', label: 'Venezuela', dialCode: '+58', shortLabel: 'VE +58' },
  { iso: 'PA', label: 'Panamá', dialCode: '+507', shortLabel: 'PA +507' },
  { iso: 'CR', label: 'Costa Rica', dialCode: '+506', shortLabel: 'CR +506' },
  { iso: 'EC', label: 'Ecuador', dialCode: '+593', shortLabel: 'EC +593' },
  { iso: 'GT', label: 'Guatemala', dialCode: '+502', shortLabel: 'GT +502' },
  { iso: 'SV', label: 'El Salvador', dialCode: '+503', shortLabel: 'SV +503' },
  { iso: 'HN', label: 'Honduras', dialCode: '+504', shortLabel: 'HN +504' },
  { iso: 'NI', label: 'Nicaragua', dialCode: '+505', shortLabel: 'NI +505' },
  { iso: 'BO', label: 'Bolivia', dialCode: '+591', shortLabel: 'BO +591' },
  { iso: 'PY', label: 'Paraguay', dialCode: '+595', shortLabel: 'PY +595' },
  { iso: 'UY', label: 'Uruguay', dialCode: '+598', shortLabel: 'UY +598' },
] as const;

const LOCAL_PHONE_CHARS_PATTERN = /^\+?[\d\s().-]+$/;

export function isValidLocalPhoneChars(rawLocal: string): boolean {
  const trimmed = rawLocal.trim();
  if (!trimmed) return false;
  return LOCAL_PHONE_CHARS_PATTERN.test(trimmed);
}

export function normalizeAndFormatPhone(
  dialCode: string,
  rawLocal: string
): {
  formatted: string;
  localDigits: string;
  totalDigits: number;
  hasValidChars: boolean;
} {
  const cleanDialCode = dialCode.trim().startsWith('+')
    ? dialCode.trim()
    : `+${dialCode.replace(/\D/g, '')}`;
  const codeDigits = cleanDialCode.replace(/\D/g, '');
  const trimmedLocal = rawLocal.trim();
  const hasValidChars = isValidLocalPhoneChars(trimmedLocal);
  const compactPrefix = trimmedLocal.replace(/[\s().-]/g, '');

  let localDigits = trimmedLocal.replace(/\D/g, '');

  // Strip duplicated country code if the user pasted it (e.g. +1809..., 001809..., or 18095550101)
  if (compactPrefix.startsWith(`+${codeDigits}`)) {
    localDigits = localDigits.slice(codeDigits.length);
  } else if (compactPrefix.startsWith(`00${codeDigits}`)) {
    localDigits = localDigits.slice(2 + codeDigits.length);
  } else if (
    localDigits.startsWith(codeDigits) &&
    localDigits.length - codeDigits.length >= 7 &&
    localDigits.length >= 11
  ) {
    localDigits = localDigits.slice(codeDigits.length);
  }

  const totalDigits = codeDigits.length + localDigits.length;
  const formatted = localDigits ? `${cleanDialCode} ${localDigits}` : '';

  return {
    formatted,
    localDigits,
    totalDigits,
    hasValidChars,
  };
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidExternalVideoUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const WHATSAPP_NUMBER = '18097155345';

export function buildStudentWhatsAppUrl(params: {
  fullName: string;
  email: string;
  phone: string;
  englishLevel: string;
  goal: string;
  selectedPlan?: string;
  pricingSummary?: string;
}): string {
  const lines = [
    'Hola, quiero información sobre las clases de inglés en LingoBridge.',
    `Nombre: ${params.fullName.trim()}`,
    `Correo: ${params.email.trim()}`,
    `WhatsApp: ${params.phone.trim()}`,
    `Nivel estimado: ${params.englishLevel}`,
    params.selectedPlan ? `Plan de interés: ${params.selectedPlan}` : '',
    params.pricingSummary ? `Precio mostrado: ${params.pricingSummary}` : '',
    `Objetivo: ${params.goal.trim()}`,
  ].filter(Boolean);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
