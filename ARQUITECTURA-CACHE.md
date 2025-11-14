# 🚀 Arquitectura de Caché - Orium Admin Panel

## 🎯 Estrategia de 3 Capas

### Resumen Ejecutivo
**NO usar Redis para caché en el cliente**. Usar estrategia híbrida con React Query + Zustand + Supabase Realtime.

---

## 📊 Comparación de Opciones

| Solución | Velocidad | Costo | Complejidad | Realtime | Recomendado |
|----------|-----------|-------|-------------|----------|-------------|
| **React Query** | ⚡⚡⚡ Muy rápido | 💰 Gratis | 🟢 Baja | ❌ No | ✅ **SÍ** |
| **Zustand Persist** | ⚡⚡⚡ Muy rápido | 💰 Gratis | 🟢 Baja | ❌ No | ✅ **SÍ** |
| **Supabase Realtime** | ⚡⚡ Rápido | 💰 Gratis* | 🟡 Media | ✅ Sí | ✅ **SÍ** |
| **Redis (servidor)** | ⚡ Medio | 💰💰 Pago | 🔴 Alta | ❌ No | ❌ **NO** |
| **localStorage** | ⚡⚡⚡ Muy rápido | 💰 Gratis | 🟢 Baja | ❌ No | ⚠️ Manual |

*Gratis hasta 200k mensajes/mes en Supabase

---

## 🏗️ Arquitectura Propuesta

### Capa 1: React Query - Caché Automático de Queries

**Propósito**: Caché inteligente de datos del servidor con invalidación automática

```typescript
// src/lib/react-query.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos (antes cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});
```

**Ventajas**:
- ✅ Caché automático por query key
- ✅ Invalidación inteligente
- ✅ Background refetching
- ✅ Optimistic updates
- ✅ DevTools para debugging
- ✅ Deduplicación de requests

**Ejemplo de uso**:
```typescript
// src/hooks/useUsers.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000, // Caché por 5 minutos
  });
}

// En el componente
function UserList() {
  const { data: users, isLoading } = useUsers();
  // Primera llamada: fetch desde Supabase
  // Siguientes llamadas (< 5min): desde caché ⚡
}
```

---

### Capa 2: Zustand Persist - Estado Global

**Propósito**: Estado de aplicación persistente (user, preferences, UI state)

```typescript
// src/store/app.store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  recentSearches: string[];
  // ... otros estados de UI
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      recentSearches: [],
      
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ 
        sidebarCollapsed: !s.sidebarCollapsed 
      })),
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        recentSearches: state.recentSearches,
      }),
    }
  )
);
```

**Qué guardar en Zustand Persist**:
- ✅ Preferencias de usuario (tema, idioma)
- ✅ Estado de UI (sidebar collapsed, tabs activos)
- ✅ Búsquedas recientes
- ✅ Filtros guardados
- ❌ NO guardar datos de negocio (usar React Query)

---

### Capa 3: Supabase Realtime - Actualizaciones Live

**Propósito**: Sincronización en tiempo real de datos críticos

```typescript
// src/hooks/useRealtimeUsers.ts
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useRealtimeUsers() {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Suscribirse a cambios en la tabla profiles
    const channel = supabase
      .channel('profiles-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'profiles',
        },
        (payload) => {
          console.log('Change received!', payload);
          
          // Invalidar caché de React Query
          queryClient.invalidateQueries({ queryKey: ['users'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}

// Usar en componente principal
function App() {
  useRealtimeUsers(); // Escucha cambios en background
  return <Dashboard />;
}
```

---

## 🎯 Estrategia por Tipo de Dato

### 📊 Datos Estáticos (cambian poco)
**Ejemplo**: Configuración, catálogos, roles

**Estrategia**: React Query con TTL largo
```typescript
useQuery({
  queryKey: ['roles'],
  queryFn: fetchRoles,
  staleTime: 60 * 60 * 1000, // 1 hora
});
```

### 👥 Datos Dinámicos (cambian frecuentemente)
**Ejemplo**: Lista de usuarios, actividad reciente

**Estrategia**: React Query + Supabase Realtime
```typescript
// Caché de 5 minutos + invalidación en tiempo real
useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
  staleTime: 5 * 60 * 1000,
});

useRealtimeUsers(); // Invalida caché cuando hay cambios
```

### 🔐 Datos de Sesión
**Ejemplo**: Usuario actual, permisos

**Estrategia**: Zustand Persist
```typescript
// Ya implementado en auth.store.ts
const { user, session } = useAuthStore();
```

### 📈 Datos en Tiempo Real Críticos
**Ejemplo**: Dashboard metrics, notificaciones

**Estrategia**: Supabase Realtime directo
```typescript
useEffect(() => {
  const channel = supabase
    .channel('metrics')
    .on('broadcast', { event: 'metric-update' }, (payload) => {
      setMetrics(payload.data);
    })
    .subscribe();
}, []);
```

---

## 🚀 Implementación Paso a Paso

### Paso 1: Setup React Query

```typescript
// src/main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

root.render(
  <QueryClientProvider client={queryClient}>
    <App />
    <ReactQueryDevtools initialIsOpen={false} />
  </QueryClientProvider>
);
```

### Paso 2: Crear Hooks de Datos

```typescript
// src/hooks/useUsers.ts
export function useUsers(filters?: UserFilters) {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => fetchUsers(filters),
    staleTime: 5 * 60 * 1000,
  });
}

// src/hooks/useUserMutations.ts
export function useCreateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      // Invalidar caché automáticamente
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}
```

### Paso 3: Usar en Componentes

```typescript
function UserList() {
  const { data: users, isLoading, error } = useUsers();
  const createUser = useCreateUser();

  if (isLoading) return <Spinner />;
  if (error) return <Error />;

  return (
    <div>
      {users.map(user => <UserCard key={user.id} user={user} />)}
      <Button onClick={() => createUser.mutate(newUser)}>
        Crear Usuario
      </Button>
    </div>
  );
}
```

---

## 📊 Comparación: Con vs Sin Caché

### Sin Caché (Actual)
```
Usuario navega a /users
  ↓ 500ms - Fetch desde Supabase
Renderiza lista
  ↓
Usuario navega a /dashboard
  ↓
Usuario vuelve a /users
  ↓ 500ms - Fetch OTRA VEZ desde Supabase ❌
Renderiza lista
```

### Con React Query
```
Usuario navega a /users
  ↓ 500ms - Fetch desde Supabase
Renderiza lista
  ↓ Guarda en caché
Usuario navega a /dashboard
  ↓
Usuario vuelve a /users
  ↓ 0ms - Desde caché ⚡✅
Renderiza lista INSTANTÁNEAMENTE
  ↓ Background refetch (si stale)
```

---

## 🎯 Ventajas de Esta Arquitectura

### Performance
- ⚡ **50-90% reducción** en llamadas a Supabase
- ⚡ **Renderizado instantáneo** de datos cacheados
- ⚡ **Deduplicación** de requests simultáneos

### UX
- ✅ **Navegación fluida** sin loading spinners
- ✅ **Optimistic updates** (UI actualiza antes de confirmar)
- ✅ **Offline-first** (muestra datos cacheados sin internet)

### Desarrollo
- ✅ **Menos código** (React Query maneja loading/error/retry)
- ✅ **DevTools** para debugging
- ✅ **Type-safe** con TypeScript

### Costo
- 💰 **Gratis** (todo en el cliente)
- 💰 **Reduce costos** de Supabase (menos requests)
- 💰 **No infraestructura** adicional

---

## ⚠️ Cuándo SÍ usar Redis

Redis es útil en el **backend** para:

### 1. Rate Limiting (ya implementado)
```typescript
// Backend/Edge Function
const attempts = await redis.incr(`login:${ip}`);
if (attempts > 5) return 'Rate limited';
```

### 2. Session Store (múltiples servidores)
```typescript
// Backend
await redis.set(`session:${sessionId}`, userData, 'EX', 3600);
```

### 3. Caché de Queries Costosas (backend)
```typescript
// Backend
const cached = await redis.get(`analytics:${date}`);
if (cached) return cached;

const data = await expensiveQuery();
await redis.set(`analytics:${date}`, data, 'EX', 3600);
```

### 4. Pub/Sub entre Servicios
```typescript
// Microservicio A
await redis.publish('user-created', userData);

// Microservicio B
redis.subscribe('user-created', (data) => {
  sendWelcomeEmail(data);
});
```

---

## 📋 Checklist de Implementación

### Fase 1: React Query (Prioridad Alta)
- [ ] Instalar `@tanstack/react-query`
- [ ] Configurar QueryClient en `main.tsx`
- [ ] Crear hooks para usuarios (`useUsers`, `useCreateUser`)
- [ ] Migrar componentes a usar hooks
- [ ] Agregar DevTools

### Fase 2: Realtime (Prioridad Media)
- [ ] Implementar `useRealtimeUsers`
- [ ] Configurar invalidación automática
- [ ] Probar sincronización multi-tab

### Fase 3: Optimizaciones (Prioridad Baja)
- [ ] Implementar optimistic updates
- [ ] Configurar prefetching
- [ ] Agregar infinite queries para listas largas

---

## 🎓 Recursos

### Documentación
- React Query: https://tanstack.com/query/latest
- Supabase Realtime: https://supabase.com/docs/guides/realtime
- Zustand Persist: https://docs.pmnd.rs/zustand/integrations/persisting-store-data

### Ejemplos
- React Query + Supabase: https://github.com/supabase/supabase/tree/master/examples/caching
- Realtime Dashboard: https://github.com/supabase/realtime

---

## 💡 Conclusión

**Recomendación Final**:

1. ✅ **React Query** para caché de datos del servidor
2. ✅ **Zustand Persist** para estado de UI
3. ✅ **Supabase Realtime** para actualizaciones live
4. ❌ **NO Redis** en el cliente (solo backend si es necesario)

Esta arquitectura te da:
- ⚡ **Performance óptimo** (caché local)
- 💰 **Costo cero** (sin infraestructura adicional)
- 🔄 **Sincronización automática** (Realtime)
- 🛠️ **Fácil mantenimiento** (menos código)

**Próximo paso**: ¿Implementamos React Query ahora?
