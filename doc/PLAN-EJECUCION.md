# 📝 PLAN DE EJECUCIÓN PASO A PASO

## Guía Detallada para Desarrollo con IA

---

## 🎯 ENFOQUE DE DESARROLLO

### Principios para IA
1. **Incremental**: Construir feature por feature, no todo a la vez
2. **Testeable**: Cada componente debe ser verificable
3. **Modular**: Componentes reutilizables desde el inicio
4. **Documentado**: Código auto-explicativo con comentarios clave

### Orden de Implementación
```
Setup → Tokens → Átomos → Moléculas → Organismos → Features → Integration
```

---

## 📦 SPRINT 1: FUNDACIÓN + AUTH + LAYOUT

### Día 1-2: Setup Completo
- ✅ Ejecutar checklist de `CHECKLIST-SETUP.md`
- ✅ Verificar todas las conexiones funcionan

### Día 3-4: Sistema de Diseño

#### 1. Tokens de Diseño
Crear archivos en `src/design/tokens/`:

**`colors.ts`**
```typescript
export const colors = {
  primary: {
    50: '#fff5f0',
    100: '#ffe8db',
    500: '#ff5100',
    600: '#e64900',
    700: '#cc4000',
  },
  neutral: {
    50: '#f5f5f5',
    100: '#e0e0e0',
    800: '#272727',
    900: '#1a1a1a',
  },
  success: { 500: '#10b981', 600: '#059669' },
  error: { 500: '#ef4444', 600: '#dc2626' },
  warning: { 500: '#f59e0b', 600: '#d97706' },
} as const;
```

**`spacing.ts`**
```typescript
export const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
} as const;
```

**`typography.ts`**
```typescript
export const typography = {
  fontFamily: {
    sans: 'Inter, system-ui, sans-serif',
    mono: 'Fira Code, monospace',
  },
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
  },
} as const;
```

### Día 5-6: Componentes Atómicos

#### Orden de Implementación
1. **Button** (más usado, empezar aquí)
2. **Input**
3. **Badge**
4. **Icon**
5. **Spinner**
6. **Avatar**
7. **Switch**
8. **Tooltip**

#### Template para Componente Atómico
```typescript
// src/components/atoms/Button/Button.tsx
import { motion } from 'framer-motion';
import { type ReactNode } from 'react';
import { colors } from '@/design/tokens/colors';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  children,
  onClick,
  type = 'button',
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      transition={{ duration: 0.2 }}
      className={getButtonClasses(variant, size, fullWidth)}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
    >
      {loading && <Spinner size="sm" />}
      {icon && !loading && <span className="mr-2">{icon}</span>}
      <span>{children}</span>
    </motion.button>
  );
}

function getButtonClasses(variant: string, size: string, fullWidth: boolean): string {
  // Implementar clases de Tailwind basadas en variantes
  const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors';
  const variants = {
    primary: 'bg-primary-500 hover:bg-primary-600 text-white',
    secondary: 'bg-neutral-800 hover:bg-neutral-900 text-white',
    outline: 'border-2 border-primary-500 text-primary-500 hover:bg-primary-50',
    ghost: 'text-neutral-800 hover:bg-neutral-100',
    danger: 'bg-error-500 hover:bg-error-600 text-white',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };
  const width = fullWidth ? 'w-full' : '';
  
  return `${base} ${variants[variant]} ${sizes[size]} ${width}`;
}

// src/components/atoms/Button/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} disabled>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).not.toHaveBeenCalled();
  });
});

// src/components/atoms/Button/index.ts
export { Button } from './Button';
export type { ButtonProps } from './Button';
```

### Día 7-8: Auth Store y Services

#### 1. Auth Store (Zustand)
```typescript
// src/features/auth/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'manager' | 'operator';
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const user = await authService.login(email, password);
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (email, password, fullName) => {
        set({ isLoading: true });
        try {
          await authService.register(email, password, fullName);
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        await authService.logout();
        set({ user: null, isAuthenticated: false });
      },

      updateProfile: async (data) => {
        const updatedUser = await authService.updateProfile(data);
        set({ user: updatedUser });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
```

#### 2. Auth Service
```typescript
// src/features/auth/services/authService.ts
import { supabase } from '@/lib/supabase';
import { sanitize } from '@/utils/sanitization';

export const authService = {
  async login(email: string, password: string) {
    const sanitizedEmail = sanitize.email(email);
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitizedEmail,
      password,
    });

    if (error) throw error;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return {
      id: data.user.id,
      email: data.user.email!,
      fullName: profile.full_name,
      role: profile.role,
      avatarUrl: profile.avatar_url,
    };
  },

  async register(email: string, password: string, fullName: string) {
    const sanitizedEmail = sanitize.email(email);
    const sanitizedFullName = sanitize.text(fullName);

    const { error } = await supabase.auth.signUp({
      email: sanitizedEmail,
      password,
      options: {
        data: {
          full_name: sanitizedFullName,
        },
      },
    });

    if (error) throw error;
  },

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async updateProfile(data: Partial<User>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const updates = {
      full_name: data.fullName ? sanitize.text(data.fullName) : undefined,
      avatar_url: data.avatarUrl,
    };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) throw error;

    return { ...data, id: user.id };
  },
};
```

### Día 9-10: Layout Components

#### 1. Sidebar
```typescript
// src/components/organisms/Sidebar/Sidebar.tsx
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Bot,
  Package,
  Calendar,
  ShoppingCart,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Bot, label: 'IAs', path: '/ai' },
  { icon: Package, label: 'Inventarios', path: '/inventory' },
  { icon: Calendar, label: 'Citas', path: '/appointments' },
  { icon: ShoppingCart, label: 'Compras', path: '/purchases' },
  { icon: Settings, label: 'Configuración', path: '/settings' },
];

export function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <motion.aside
      initial={{ width: 256 }}
      animate={{ width: isExpanded ? 256 : 80 }}
      transition={{ duration: 0.3 }}
      className="bg-neutral-900 text-white h-screen p-4 relative"
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -right-3 top-8 bg-primary-500 rounded-full p-1"
      >
        {isExpanded ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      {/* Logo */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-primary-500">
          {isExpanded ? 'Orium' : 'O'}
        </h1>
      </div>

      {/* Navigation */}
      <nav>
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-500 text-white'
                      : 'text-neutral-400 hover:bg-neutral-800'
                  }`
                }
              >
                <item.icon size={20} />
                {isExpanded && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </motion.aside>
  );
}
```

#### 2. DashboardLayout
```typescript
// src/components/layout/DashboardLayout/DashboardLayout.tsx
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/organisms/Sidebar';
import { Header } from '@/components/organisms/Header';

export function DashboardLayout() {
  return (
    <div className="flex h-screen bg-neutral-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

### Día 11-12: Autenticación UI

#### LoginForm
```typescript
// src/features/auth/components/LoginForm/LoginForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { toast } from '@/components/molecules/Toast';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.email, data.password);
      toast.success('¡Bienvenido!');
    } catch (error) {
      toast.error('Error al iniciar sesión');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md">
      <div>
        <Input
          type="email"
          label="Email"
          placeholder="tu@email.com"
          error={errors.email?.message}
          {...register('email')}
        />
      </div>

      <div>
        <Input
          type="password"
          label="Contraseña"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
      </div>

      <Button type="submit" loading={isLoading} fullWidth>
        Iniciar Sesión
      </Button>
    </form>
  );
}
```

### Día 13-14: RBAC y Rate Limiting

#### RBAC Implementation
```typescript
// src/utils/rbac.ts
import { useAuthStore } from '@/features/auth/store/authStore';

export type Role = 'admin' | 'manager' | 'operator';
export type Permission =
  | 'ai:create' | 'ai:read' | 'ai:update' | 'ai:delete'
  | 'inventory:create' | 'inventory:read' | 'inventory:update' | 'inventory:delete'
  | 'purchase:read' | 'purchase:manage'
  | 'appointment:create' | 'appointment:read' | 'appointment:manage'
  | 'analytics:view' | 'settings:manage';

const rolePermissions: Record<Role, Permission[]> = {
  admin: ['*'], // Todos los permisos
  manager: [
    'ai:create', 'ai:read', 'ai:update',
    'inventory:create', 'inventory:read', 'inventory:update',
    'purchase:read', 'purchase:manage',
    'appointment:create', 'appointment:read', 'appointment:manage',
    'analytics:view',
  ],
  operator: [
    'ai:read',
    'inventory:read',
    'purchase:read',
    'appointment:create', 'appointment:read',
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  const permissions = rolePermissions[role];
  return permissions.includes('*') || permissions.includes(permission);
}

export function usePermission(permission: Permission): boolean {
  const user = useAuthStore((state) => state.user);
  if (!user) return false;
  return hasPermission(user.role, permission);
}

// HOC para proteger componentes
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permission: Permission
) {
  return (props: P) => {
    const hasAccess = usePermission(permission);
    
    if (!hasAccess) {
      return (
        <div className="text-center p-8">
          <p className="text-error-500">No tienes permisos para ver esto</p>
        </div>
      );
    }
    
    return <Component {...props} />;
  };
}
```

#### Rate Limiter
```typescript
// src/utils/rate-limiter.ts
import { redis } from '@/lib/redis-client';

export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const now = Date.now();
  const windowStart = now - windowSeconds * 1000;

  try {
    // Usar sorted set para sliding window
    await redis.zremrangebyscore(key, 0, windowStart);
    const current = await redis.zcard(key);

    if (current < limit) {
      await redis.zadd(key, now, `${now}-${Math.random()}`);
      await redis.expire(key, windowSeconds);
      return { allowed: true, remaining: limit - current - 1 };
    }

    return { allowed: false, remaining: 0 };
  } catch (error) {
    console.error('Rate limiter error:', error);
    // En caso de error, permitir la request (fail open)
    return { allowed: true, remaining: limit };
  }
}

// Middleware para auth
export async function authRateLimiter(ip: string): Promise<boolean> {
  const { allowed } = await checkRateLimit(`auth:${ip}`, 5, 900); // 5 req/15min
  return allowed;
}
```

---

## 📊 SPRINT 2: DASHBOARD + AI MANAGEMENT + COMPONENTES GLOBALES

### Día 1-3: Cache Service y Monitoring

#### Cache Service
```typescript
// src/lib/cache-service.ts
import { redis } from './redis-client';
import { cacheMetrics } from './monitoring';

export class CacheService {
  private defaultTTL = 3600; // 1 hora

  async cacheQuery<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = this.defaultTTL
  ): Promise<T> {
    try {
      const cached = await redis.get(key);
      if (cached) {
        cacheMetrics.hits.inc({ cache_key: key });
        return JSON.parse(cached);
      }
      cacheMetrics.misses.inc({ cache_key: key });
    } catch (error) {
      console.error('Cache read error:', error);
    }

    const data = await fetcher();
    
    try {
      await redis.setex(key, ttl, JSON.stringify(data));
    } catch (error) {
      console.error('Cache write error:', error);
    }

    return data;
  }

  async invalidate(pattern: string): Promise<void> {
    try {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } catch (error) {
      console.error('Cache invalidation error:', error);
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      if (ttl) {
        await redis.setex(key, ttl, JSON.stringify(value));
      } else {
        await redis.set(key, JSON.stringify(value));
      }
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const cached = await redis.get(key);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }
}

export const cacheService = new CacheService();
```

### Día 4-7: DataTable Global Component ⭐

Este es el componente más importante de toda la aplicación.

```typescript
// src/components/organisms/DataTable/DataTable.tsx
interface Column<T> {
  key: keyof T | string;
  header: string;
  sortable?: boolean;
  cell?: (row: T) => React.ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchable?: boolean;
  filterable?: boolean;
  filters?: Filter[];
  sortable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  actions?: (row: T) => React.ReactNode;
  selectable?: boolean;
  onSelectionChange?: (selected: T[]) => void;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchable = false,
  filterable = false,
  filters = [],
  sortable = true,
  pagination = true,
  pageSize = 20,
  loading = false,
  onRowClick,
  actions,
  selectable = false,
  onSelectionChange,
}: DataTableProps<T>) {
  // Implementación completa en archivo separado debido a extensión
}
```

### Día 8-10: AI Management

Implementar usando DataTable para la lista de IAs.

### Día 11-14: Dashboard con Métricas

---

## 🔄 METODOLOGÍA DE DESARROLLO

### Ciclo por Componente
1. **Planificar**: Leer especificación del componente
2. **Implementar**: Escribir código siguiendo ejemplos
3. **Testar**: Crear tests unitarios
4. **Integrar**: Usar en features
5. **Verificar**: Comprobar funcionamiento

### Checklist por Feature
- [ ] Componentes UI creados
- [ ] Store (si necesita estado)
- [ ] Service (si necesita API)
- [ ] Tests unitarios (>80% coverage)
- [ ] Storybook stories
- [ ] Integrado en routing
- [ ] Documentado

---

## 📝 NEXT STEPS

1. Completar setup siguiendo `CHECKLIST-SETUP.md`
2. Comenzar Sprint 1 según `ROADMAP-8-SPRINTS.md`
3. Seguir este plan paso a paso
4. Reportar progreso al final de cada día

---

**¡Desarrollo sistematizado listo para ejecutar! 🚀**
