import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/lib/supabase';
import { authService } from '@/services/auth.service';
import { logger } from '@/lib/logger';
import type { AuthState, User, LoginCredentials, RegisterCredentials, AuthError } from '@/types/auth';

interface AuthStore extends AuthState {
  // Actions
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error: AuthError | null }>;
  register: (credentials: RegisterCredentials) => Promise<{ success: boolean; error: AuthError | null }>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
  setUser: (user: User | null) => void;
  setSession: (session: any) => void;
  checkPermission: (requiredRole: string) => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      session: null,
      loading: false,
      initialized: false,

      // Initialize auth state
      initialize: async () => {
        if (get().initialized) return;

        set({ loading: true });
        logger.info('Initializing auth state...');

        try {
          // Get current session
          const { session } = await authService.getSession();

          if (session) {
            // Get user profile
            const { user, error } = await authService.getCurrentUser();

            if (user && !error) {
              set({ user, session, loading: false, initialized: true });
              logger.info({ userId: user.id, role: user.role }, 'Auth state initialized with user');
            } else {
              set({ user: null, session: null, loading: false, initialized: true });
              logger.info('Auth state initialized without user');
            }
          } else {
            set({ user: null, session: null, loading: false, initialized: true });
            logger.info('No active session found');
          }

          // Listen to auth changes
          supabase.auth.onAuthStateChange(async (event, session) => {
            logger.info({ event }, 'Auth state changed');

            if (event === 'SIGNED_IN' && session) {
              const { user } = await authService.getCurrentUser();
              set({ user, session });
            } else if (event === 'SIGNED_OUT') {
              set({ user: null, session: null });
            } else if (event === 'TOKEN_REFRESHED' && session) {
              set({ session });
            }
          });
        } catch (error) {
          logger.error({ error }, 'Failed to initialize auth state');
          set({ user: null, session: null, loading: false, initialized: true });
        }
      },

      // Login
      login: async (credentials) => {
        set({ loading: true });

        const { user, error } = await authService.login(credentials);

        if (error) {
          set({ loading: false });
          return { success: false, error };
        }

        if (user) {
          const { session } = await authService.getSession();
          set({ user, session: session || null, loading: false });
          return { success: true, error: null };
        }

        set({ loading: false });
        return { success: false, error: { message: 'Error desconocido', code: 'UNKNOWN_ERROR' } };
      },

      // Register
      register: async (credentials) => {
        set({ loading: true });

        const { user, error } = await authService.register(credentials);

        if (error) {
          set({ loading: false });
          return { success: false, error };
        }

        if (user) {
          // Note: Supabase may require email confirmation
          set({ loading: false });
          logger.info({ userId: user.id }, 'User registered - check email for confirmation');
          return { success: true, error: null };
        }

        set({ loading: false });
        return { success: false, error: { message: 'Error desconocido', code: 'UNKNOWN_ERROR' } };
      },

      // Logout
      logout: async () => {
        set({ loading: true });

        const { error } = await authService.logout();

        if (error) {
          logger.error({ error }, 'Logout failed');
        }

        set({ user: null, session: null, loading: false });
      },

      // Set user manually
      setUser: (user) => {
        set({ user });
      },

      // Set session manually
      setSession: (session) => {
        set({ session });
      },

      // Check if user has required permission
      checkPermission: (requiredRole) => {
        const { user } = get();
        if (!user) return false;

        const roleHierarchy: Record<string, number> = {
          operator: 1,
          manager: 2,
          admin: 3,
        };

        const userLevel = roleHierarchy[user.role] || 0;
        const requiredLevel = roleHierarchy[requiredRole] || 0;

        return userLevel >= requiredLevel;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        session: state.session,
      }),
    }
  )
);
