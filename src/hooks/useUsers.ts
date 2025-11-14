import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  fetchUsers, 
  fetchUserById, 
  createUser, 
  updateUser, 
  deleteUser,
  type User,
  type UserFilters 
} from '@/services/users.service';
import { logger } from '@/lib/logger';

/**
 * Hook para obtener lista de usuarios con caché automático
 */
export function useUsers(filters?: UserFilters) {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => fetchUsers(filters),
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
  });
}

/**
 * Hook para obtener un usuario específico
 */
export function useUser(id: string) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => fetchUserById(id),
    enabled: !!id, // Solo ejecutar si hay ID
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook para crear usuario con invalidación automática de caché
 */
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: (newUser) => {
      logger.info({ userId: newUser.id }, 'User created - invalidating cache');
      
      // Invalidar lista de usuarios para refetch
      queryClient.invalidateQueries({ queryKey: ['users'] });
      
      // Agregar el nuevo usuario al caché directamente (optimistic)
      queryClient.setQueryData(['user', newUser.id], newUser);
    },
    onError: (error) => {
      logger.error({ error }, 'Failed to create user');
    },
  });
}

/**
 * Hook para actualizar usuario
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<User> }) => 
      updateUser(id, updates),
    onMutate: async ({ id, updates }) => {
      // Cancelar refetches en progreso
      await queryClient.cancelQueries({ queryKey: ['user', id] });

      // Snapshot del valor anterior
      const previousUser = queryClient.getQueryData(['user', id]);

      // Optimistic update
      queryClient.setQueryData(['user', id], (old: any) => ({
        ...old,
        ...updates,
      }));

      return { previousUser };
    },
    onError: (error, { id }, context) => {
      // Rollback en caso de error
      if (context?.previousUser) {
        queryClient.setQueryData(['user', id], context.previousUser);
      }
      logger.error({ error }, 'Failed to update user');
    },
    onSuccess: (updatedUser) => {
      logger.info({ userId: updatedUser.id }, 'User updated - invalidating cache');
      
      // Invalidar lista de usuarios
      queryClient.invalidateQueries({ queryKey: ['users'] });
      
      // Actualizar caché del usuario específico
      queryClient.setQueryData(['user', updatedUser.id], updatedUser);
    },
  });
}

/**
 * Hook para eliminar usuario
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: (_, deletedId) => {
      logger.info({ userId: deletedId }, 'User deleted - invalidating cache');
      
      // Invalidar lista de usuarios
      queryClient.invalidateQueries({ queryKey: ['users'] });
      
      // Remover del caché
      queryClient.removeQueries({ queryKey: ['user', deletedId] });
    },
    onError: (error) => {
      logger.error({ error }, 'Failed to delete user');
    },
  });
}

/**
 * Hook para prefetch de usuarios (cargar antes de navegar)
 */
export function usePrefetchUsers() {
  const queryClient = useQueryClient();

  return (filters?: UserFilters) => {
    queryClient.prefetchQuery({
      queryKey: ['users', filters],
      queryFn: () => fetchUsers(filters),
      staleTime: 5 * 60 * 1000,
    });
  };
}
