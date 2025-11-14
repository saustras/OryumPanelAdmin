import { type ReactNode } from 'react';
import { useAuth, usePermission } from '@/hooks/useAuth';
import { Spinner } from '@/components/atoms/Spinner';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
  fallback?: ReactNode;
}

/**
 * Componente para proteger rutas que requieren autenticación
 */
export function ProtectedRoute({ children, requiredRole, fallback }: ProtectedRouteProps) {
  const { isAuthenticated, loading, initialized } = useAuth();
  const { hasPermission } = usePermission(requiredRole || 'operator');

  // Mostrar loading mientras se inicializa
  if (loading || !initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <Spinner size="xl" />
          <p className="mt-4 text-neutral-600">Cargando...</p>
        </div>
      </div>
    );
  }

  // No autenticado
  if (!isAuthenticated) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md">
          <h2 className="text-2xl font-bold text-neutral-800 mb-4">Acceso Restringido</h2>
          <p className="text-neutral-600 mb-6">Debes iniciar sesión para acceder a esta página.</p>
          <a
            href="/login"
            className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Iniciar Sesión
          </a>
        </div>
      </div>
    );
  }

  // Sin permisos suficientes
  if (requiredRole && !hasPermission) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md">
          <h2 className="text-2xl font-bold text-error-600 mb-4">Acceso Denegado</h2>
          <p className="text-neutral-600 mb-6">
            No tienes permisos suficientes para acceder a esta página.
          </p>
          <p className="text-sm text-neutral-500">Rol requerido: {requiredRole}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
