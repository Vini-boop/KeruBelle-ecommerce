import { ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../providers/AuthProvider';
import type { UserRole } from '../../providers/AuthProvider';

interface ProtectedRouteProps {
  children: ReactElement;
  redirectTo?: string;
  requiredRole?: UserRole;
}

export function ProtectedRoute({
  children,
  redirectTo = '/login',
  requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login page with return url
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // If a specific role is required and user doesn't have it, redirect to home
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}