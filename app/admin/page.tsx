'use client';

import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PortalShell } from '@/components/PortalShell';

export default function AdminPortalPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <PortalShell
        title="Panel de Administración"
        description="Esta ruta ya está protegida y validada para el rol Administrador. En el siguiente paso se construirá la gestión completa de leads, profesores, estudiantes, asignaciones mensuales y balance de pagos."
        plannedModules={[
          {
            name: 'Gestión de solicitudes (leads)',
            description: 'Seguimiento de leads de estudiantes y postulaciones docentes.',
            status: 'En preparación',
          },
          {
            name: 'Directorio de perfiles',
            description: 'Altas, estados y tarifas por hora de profesores y alumnos.',
            status: 'Próximamente',
          },
          {
            name: 'Asignaciones mensuales',
            description: 'Vínculo entre estudiante, profesor, plan y día de cobro.',
            status: 'Próximamente',
          },
          {
            name: 'Ingresos y pagos',
            description: 'Balance mensual entre cobros de estudiantes y pagos docentes.',
            status: 'Próximamente',
          },
        ]}
      />
    </ProtectedRoute>
  );
}
