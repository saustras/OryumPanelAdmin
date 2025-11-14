import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

/**
 * Hook para sincronizar caché de React Query con Supabase Realtime
 * 
 * Escucha cambios en tablas específicas e invalida el caché automáticamente
 */
export function useRealtimeSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    logger.info('🔄 Initializing Realtime sync...');

    // Suscribirse a cambios en la tabla profiles
    const profilesChannel = supabase
      .channel('profiles-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'profiles',
        },
        (payload) => {
          logger.info({ event: payload.eventType, table: 'profiles' }, 'Realtime change detected');
          
          // Invalidar caché de usuarios
          queryClient.invalidateQueries({ queryKey: ['users'] });
          queryClient.invalidateQueries({ queryKey: ['user', payload.new?.id] });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          logger.info('✅ Realtime sync active for profiles');
        }
      });

    // Cleanup al desmontar
    return () => {
      logger.info('🔌 Disconnecting Realtime sync...');
      supabase.removeChannel(profilesChannel);
    };
  }, [queryClient]);
}

/**
 * Hook para sincronizar una tabla específica
 */
export function useRealtimeTable(table: string, queryKey: string[]) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`${table}-changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
        },
        (payload) => {
          logger.info({ event: payload.eventType, table }, 'Realtime change detected');
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, queryKey, queryClient]);
}
