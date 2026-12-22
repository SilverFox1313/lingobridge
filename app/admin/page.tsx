'use client';

import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export default function AdminPortalPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminDashboard />
    </ProtectedRoute>
  );
}
