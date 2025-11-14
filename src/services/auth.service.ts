import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import { loginRateLimiter, registerRateLimiter } from '@/utils/rate-limiter';
import { sanitizeEmail, sanitizeInput, isValidEmail, isStrongPassword } from '@/utils/sanitize';
import type { LoginCredentials, RegisterCredentials, User, AuthError } from '@/types/auth';

/**
 * Servicio de autenticación con Supabase
 */
export class AuthService {
  /**
   * Login con rate limiting y sanitización
   */
  async login(credentials: LoginCredentials): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const email = sanitizeEmail(credentials.email);

      // Validar email
      if (!isValidEmail(email)) {
        return { user: null, error: { message: 'Email inválido', code: 'INVALID_EMAIL' } };
      }

      // Rate limiting
      const rateLimitResult = await loginRateLimiter.check(email, 'login');
      if (!rateLimitResult.allowed) {
        logger.warn({ email, rateLimitResult }, 'Login blocked by rate limiter');
        return {
          user: null,
          error: {
            message: rateLimitResult.blocked
              ? `Demasiados intentos fallidos. Intenta de nuevo en ${Math.ceil((rateLimitResult.resetAt.getTime() - Date.now()) / 60000)} minutos.`
              : 'Demasiados intentos. Intenta más tarde.',
            code: 'RATE_LIMIT_EXCEEDED',
          },
        };
      }

      // Intentar login
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: credentials.password,
      });

      if (error) {
        logger.warn({ email, error: error.message }, 'Login failed');
        return { user: null, error: { message: error.message, code: error.name } };
      }

      if (!data.user) {
        return { user: null, error: { message: 'Usuario no encontrado', code: 'USER_NOT_FOUND' } };
      }

      // Obtener perfil del usuario
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) {
        logger.error({ userId: data.user.id, error: profileError }, 'Failed to fetch user profile');
      }

      const user: User = {
        id: data.user.id,
        email: data.user.email!,
        role: profile?.role || 'operator',
        full_name: profile?.full_name,
        avatar_url: profile?.avatar_url,
        created_at: data.user.created_at,
        updated_at: data.user.updated_at || data.user.created_at,
      };

      // Reset rate limit on successful login
      await loginRateLimiter.reset(email, 'login');

      logger.info({ userId: user.id, email: user.email, role: user.role }, 'User logged in successfully');

      return { user, error: null };
    } catch (error: any) {
      logger.error({ error }, 'Login service error');
      return { user: null, error: { message: 'Error al iniciar sesión', code: 'UNKNOWN_ERROR' } };
    }
  }

  /**
   * Registro con rate limiting y validación
   */
  async register(credentials: RegisterCredentials): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const email = sanitizeEmail(credentials.email);
      const fullName = sanitizeInput(credentials.full_name);

      // Validaciones
      if (!isValidEmail(email)) {
        return { user: null, error: { message: 'Email inválido', code: 'INVALID_EMAIL' } };
      }

      if (!isStrongPassword(credentials.password)) {
        return {
          user: null,
          error: {
            message: 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número',
            code: 'WEAK_PASSWORD',
          },
        };
      }

      if (!fullName || fullName.length < 2) {
        return { user: null, error: { message: 'Nombre completo requerido', code: 'INVALID_NAME' } };
      }

      // Rate limiting
      const rateLimitResult = await registerRateLimiter.check(email, 'register');
      if (!rateLimitResult.allowed) {
        logger.warn({ email, rateLimitResult }, 'Registration blocked by rate limiter');
        return {
          user: null,
          error: {
            message: 'Demasiados intentos de registro. Intenta más tarde.',
            code: 'RATE_LIMIT_EXCEEDED',
          },
        };
      }

      // Registrar usuario
      const { data, error } = await supabase.auth.signUp({
        email,
        password: credentials.password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        logger.warn({ email, error: error.message }, 'Registration failed');
        return { user: null, error: { message: error.message, code: error.name } };
      }

      if (!data.user) {
        return { user: null, error: { message: 'Error al crear usuario', code: 'USER_CREATION_FAILED' } };
      }

      const user: User = {
        id: data.user.id,
        email: data.user.email!,
        role: 'operator', // Default role
        full_name: fullName,
        created_at: data.user.created_at,
        updated_at: data.user.created_at,
      };

      logger.info({ userId: user.id, email: user.email }, 'User registered successfully');

      return { user, error: null };
    } catch (error: any) {
      logger.error({ error }, 'Registration service error');
      return { user: null, error: { message: 'Error al registrar usuario', code: 'UNKNOWN_ERROR' } };
    }
  }

  /**
   * Logout
   */
  async logout(): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        logger.error({ error }, 'Logout failed');
        return { error: { message: error.message, code: error.name } };
      }

      logger.info('User logged out successfully');
      return { error: null };
    } catch (error: any) {
      logger.error({ error }, 'Logout service error');
      return { error: { message: 'Error al cerrar sesión', code: 'UNKNOWN_ERROR' } };
    }
  }

  /**
   * Obtener sesión actual
   */
  async getSession() {
    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        logger.error({ error }, 'Failed to get session');
        return { session: null, error };
      }

      return { session: data.session, error: null };
    } catch (error: any) {
      logger.error({ error }, 'Get session error');
      return { session: null, error };
    }
  }

  /**
   * Obtener usuario actual
   */
  async getCurrentUser(): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const { data: { user: authUser }, error } = await supabase.auth.getUser();

      if (error || !authUser) {
        return { user: null, error: error ? { message: error.message, code: error.name } : null };
      }

      // Obtener perfil
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      const user: User = {
        id: authUser.id,
        email: authUser.email!,
        role: profile?.role || 'operator',
        full_name: profile?.full_name,
        avatar_url: profile?.avatar_url,
        created_at: authUser.created_at,
        updated_at: authUser.updated_at || authUser.created_at,
      };

      return { user, error: null };
    } catch (error: any) {
      logger.error({ error }, 'Get current user error');
      return { user: null, error: { message: 'Error al obtener usuario', code: 'UNKNOWN_ERROR' } };
    }
  }
}

export const authService = new AuthService();
