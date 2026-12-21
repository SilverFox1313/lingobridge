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
}): string {
  const lines = [
    'Hola, quiero información sobre las clases de inglés en LingoBridge.',
    `Nombre: ${params.fullName.trim()}`,
    `Correo: ${params.email.trim()}`,
    `WhatsApp: ${params.phone.trim()}`,
    `Nivel estimado: ${params.englishLevel}`,
    params.selectedPlan ? `Plan de interés: ${params.selectedPlan}` : '',
    `Objetivo: ${params.goal.trim()}`,
  ].filter(Boolean);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
