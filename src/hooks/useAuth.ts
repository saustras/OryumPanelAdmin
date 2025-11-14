import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';

/**
 * Hook personalizado para acceder al estado de autenticación
 */
export function useAuth() {
  const {
    user,
    session,
    loading,
    initialized,
    login,
    register,
    logout,
    initialize,
    checkPermission,
  } = useAuthStore();

  // Initialize auth on mount
  useEffect(() => {
    if (!initialized) {
      initialize();
    }
  }, [initialized, initialize]);

  return {
    user,
    session,
    loading,
    initialized,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    checkPermission,
  };
}

/**
 * Hook para verificar permisos
 */
export function usePermission(requiredRole: string) {
  const { user, checkPermission } = useAuthStore();

  return {
    hasPermission: checkPermission(requiredRole),
    user,
  };
}

/**
 * Hook para requerir autenticación
 */
export function useRequireAuth() {
  const { user, loading, initialized } = useAuth();

  return {
    user,
    loading: loading || !initialized,
    isAuthenticated: !!user,
  };
}
