import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'manager' | 'operator';
  full_name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface UserFilters {
  role?: string;
  search?: string;
}

/**
 * Obtener lista de usuarios
 */
export async function fetchUsers(filters?: UserFilters): Promise<User[]> {
  logger.info({ filters }, 'Fetching users from Supabase');

  let query = supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  // Aplicar filtros
  if (filters?.role) {
    query = query.eq('role', filters.role);
  }

  if (filters?.search) {
    query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;

  if (error) {
    logger.error({ error }, 'Failed to fetch users');
    throw error;
  }

  logger.info({ count: data?.length }, 'Users fetched successfully');
  return data || [];
}

/**
 * Obtener un usuario por ID
 */
export async function fetchUserById(id: string): Promise<User | null> {
  logger.info({ userId: id }, 'Fetching user by ID');

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    logger.error({ error, userId: id }, 'Failed to fetch user');
    throw error;
  }

  return data;
}

/**
 * Crear nuevo usuario
 */
export async function createUser(userData: Partial<User>): Promise<User> {
  logger.info({ userData }, 'Creating new user');

  const { data, error } = await supabase
    .from('profiles')
    .insert([userData])
    .select()
    .single();

  if (error) {
    logger.error({ error }, 'Failed to create user');
    throw error;
  }

  logger.info({ userId: data.id }, 'User created successfully');
  return data;
}

/**
 * Actualizar usuario
 */
export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  logger.info({ userId: id, updates }, 'Updating user');

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    logger.error({ error, userId: id }, 'Failed to update user');
    throw error;
  }

  logger.info({ userId: id }, 'User updated successfully');
  return data;
}

/**
 * Eliminar usuario
 */
export async function deleteUser(id: string): Promise<void> {
  logger.info({ userId: id }, 'Deleting user');

  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', id);

  if (error) {
    logger.error({ error, userId: id }, 'Failed to delete user');
    throw error;
  }

  logger.info({ userId: id }, 'User deleted successfully');
}
