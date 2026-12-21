'use client';

import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PortalShell } from '@/components/PortalShell';

export default function TeacherPortalPage() {
  return (
    <ProtectedRoute allowedRoles={['teacher']}>
      <PortalShell
        title="Portal del Profesor"
        description="Esta ruta ya está protegida y validada para el rol Profesor. En el siguiente paso se construirá la vista de estudiantes asignados, enlace de Google Meet, registro de clases impartidas y resumen de pagos."
        plannedModules={[
          {
            name: 'Mis estudiantes asignados',
            description: 'Lista de alumnos activos, plan semanal y notas de seguimiento.',
            status: 'En preparación',
          },
          {
            name: 'Registro de clases',
            description: 'Carga rápida de sesiones completadas, horas y observaciones.',
            status: 'Próximamente',
          },
          {
            name: 'Enlace de videollamada',
            description: 'Acceso directo y configuración de tu sala de Google Meet.',
            status: 'Próximamente',
          },
          {
            name: 'Historial de pagos',
            description: 'Resumen mensual de horas acumuladas y pagos confirmados.',
            status: 'Próximamente',
          },
        ]}
      />
    </ProtectedRoute>
  );
}
