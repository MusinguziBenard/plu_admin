// src/components/ProtectedRoute.tsx — auth guard for all admin pages (renders nested routes)
import { Navigate, Outlet } from 'react-router-dom';
import { session } from '../api/api';

export default function ProtectedRoute() {
  const ok = !!session.token() && session.user()?.role === 'admin';
  return ok ? <Outlet /> : <Navigate to="/login" replace />;
}
