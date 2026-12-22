'use client';

import { ArrowLeft } from 'lucide-react';
import {
  ADMIN_MODULES,
  getModuleStatusBadgeClass,
  type AdminModuleId,
} from '@/components/admin/adminTypes';

interface AdminModulePlaceholderProps {
  moduleId: AdminModuleId;
  onBackToOverview: () => void;
}

export function AdminModulePlaceholder({
  moduleId,
  onBackToOverview,
}: AdminModulePlaceholderProps) {
  const mod = ADMIN_MODULES.find((item) => item.id === moduleId);
  if (!mod) return null;

  const Icon = mod.icon;

  return (
    <div className="space-y-6">
      <div className="soft-card-shadow rounded-3xl bg-white p-7 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${mod.iconBg} ${mod.iconColor}`}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ${getModuleStatusBadgeClass(mod.status)}`}
          >
            {mod.status}
          </span>
        </div>

        <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#111111]">
          {mod.name}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5B616E]">
          {mod.description} Este módulo estará disponible en la siguiente
          iteración del panel de administración de LingoBridge.
        </p>

        <button
          type="button"
          onClick={onBackToOverview}
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#F45B35]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a Resumen general
        </button>
      </div>
    </div>
  );
}
