'use client';

import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PortalShell } from '@/components/PortalShell';

export default function StudentPortalPage() {
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <PortalShell
        title="Portal del Estudiante"
        description="Esta ruta ya está protegida y validada para el rol Estudiante. En el siguiente paso se construirá tu espacio para ver tu profesor asignado, tu plan mensual, el enlace de clase y el historial de sesiones."
        plannedModules={[
          {
            name: 'Mi profesor y enlace de clase',
            description: 'Acceso directo a tu sala de clase en vivo con tu tutor fijo.',
            status: 'En preparación',
          },
          {
            name: 'Mi plan mensual',
            description: 'Resumen de sesiones semanales, tarifa y día de facturación.',
            status: 'Próximamente',
          },
          {
            name: 'Historial de sesiones',
            description: 'Registro de clases completadas y notas de tu profesor.',
            status: 'Próximamente',
          },
          {
            name: 'Estado de pagos',
            description: 'Consulta de mensualidades pagadas o pendientes.',
            status: 'Próximamente',
          },
        ]}
      />
    </ProtectedRoute>
  );
}
