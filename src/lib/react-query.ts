import { QueryClient } from '@tanstack/react-query';

/**
 * React Query Client Configuration
 * 
 * Configuración optimizada para caché de datos de Supabase
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Tiempo que los datos se consideran "frescos" (no refetch)
      staleTime: 5 * 60 * 1000, // 5 minutos
      
      // Tiempo que los datos permanecen en caché (garbage collection)
      gcTime: 10 * 60 * 1000, // 10 minutos (antes cacheTime en v4)
      
      // Reintentos en caso de error
      retry: 1,
      
      // No refetch al cambiar de ventana (mejora performance)
      refetchOnWindowFocus: false,
      
      // Sí refetch al reconectar internet
      refetchOnReconnect: true,
      
      // No refetch al montar componente si hay datos en caché
      refetchOnMount: false,
    },
    mutations: {
      // Reintentos para mutaciones
      retry: 0,
    },
  },
});
