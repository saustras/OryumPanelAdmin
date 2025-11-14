# 🗄️ Configuración de Supabase - Orium Admin Panel

## 📋 Índice

1. [Requisitos Previos](#requisitos-previos)
2. [Instalación Paso a Paso](#instalación-paso-a-paso)
3. [Estructura de Base de Datos](#estructura-de-base-de-datos)
4. [Row Level Security (RLS)](#row-level-security-rls)
5. [Funciones y Triggers](#funciones-y-triggers)
6. [Configuración de Realtime](#configuración-de-realtime)
7. [Crear Usuario Admin](#crear-usuario-admin)
8. [Verificación](#verificación)
9. [Troubleshooting](#troubleshooting)

---

## 📦 Requisitos Previos

- ✅ Cuenta de Supabase (gratis en https://supabase.com)
- ✅ Proyecto de Supabase creado
- ✅ Credenciales en `.env` (VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY)

---

## 🚀 Instalación Paso a Paso

### Paso 1: Abrir SQL Editor

1. Ve a tu proyecto en Supabase
2. Click en **"SQL Editor"** en el menú lateral
3. Click en **"New query"**

### Paso 2: Ejecutar Schema

1. Copia todo el contenido de `supabase/schema.sql`
2. Pégalo en el SQL Editor
3. Click en **"Run"** (o Ctrl+Enter)
4. Espera a que termine (puede tomar 10-30 segundos)

### Paso 3: Verificar Creación

Deberías ver un mensaje como:
```
Success. No rows returned
```

Y en la sección de resultados:
```
status: "Tablas creadas"
count: 4
```

---

## 🗂️ Estructura de Base de Datos

### Tablas Creadas

#### 1. `profiles` - Perfiles de Usuario
```sql
- id (UUID, PK) → Referencia a auth.users
- email (TEXT, UNIQUE)
- full_name (TEXT)
- avatar_url (TEXT)
- role (TEXT) → 'admin', 'manager', 'operator'
- is_active (BOOLEAN)
- email_verified (BOOLEAN)
- metadata (JSONB)
- created_at, updated_at, last_sign_in_at (TIMESTAMPTZ)
```

**Roles y Jerarquía:**
- `admin` (nivel 3) - Acceso total
- `manager` (nivel 2) - Gestión de usuarios
- `operator` (nivel 1) - Solo lectura

#### 2. `user_sessions` - Historial de Sesiones
```sql
- id (UUID, PK)
- user_id (UUID, FK → profiles)
- session_token (TEXT)
- ip_address (INET)
- user_agent (TEXT)
- device_info (JSONB)
- country, city (TEXT)
- started_at, ended_at, last_activity_at (TIMESTAMPTZ)
- is_active (BOOLEAN)
```

#### 3. `audit_logs` - Logs de Auditoría
```sql
- id (UUID, PK)
- user_id (UUID, FK → profiles)
- user_email, user_role (TEXT)
- action (TEXT) → 'create', 'update', 'delete', 'login', etc.
- resource_type (TEXT) → 'user', 'post', 'setting', etc.
- resource_id (TEXT)
- old_values, new_values, metadata (JSONB)
- ip_address (INET)
- user_agent (TEXT)
- created_at (TIMESTAMPTZ)
```

#### 4. `rate_limits` - Control de Rate Limiting
```sql
- id (UUID, PK)
- identifier (TEXT) → IP, user_id, etc.
- action (TEXT) → 'login', 'register', 'api_call'
- attempts, max_attempts (INTEGER)
- window_start, window_end, blocked_until (TIMESTAMPTZ)
- is_blocked (BOOLEAN)
```

---

## 🔒 Row Level Security (RLS)

### Políticas Implementadas

#### Profiles

| Acción | Quién | Condición |
|--------|-------|-----------|
| SELECT | Usuario | Su propio perfil |
| SELECT | Admin | Todos los perfiles |
| SELECT | Manager | Operators y Managers |
| UPDATE | Usuario | Su propio perfil (excepto role) |
| UPDATE | Admin | Cualquier perfil |
| INSERT | Admin | Crear usuarios |
| DELETE | Admin | Eliminar usuarios |

#### User Sessions

| Acción | Quién | Condición |
|--------|-------|-----------|
| SELECT | Usuario | Sus propias sesiones |
| SELECT | Admin | Todas las sesiones |
| INSERT | Sistema | Sin restricción |
| UPDATE | Usuario | Sus propias sesiones |

#### Audit Logs

| Acción | Quién | Condición |
|--------|-------|-----------|
| SELECT | Admin | Todos los logs |
| INSERT | Sistema | Sin restricción |
| UPDATE | Nadie | Logs inmutables |
| DELETE | Nadie | Logs inmutables |

#### Rate Limits

| Acción | Quién | Condición |
|--------|-------|-----------|
| ALL | Sistema | Sin restricción |

---

## ⚙️ Funciones y Triggers

### Triggers Automáticos

#### 1. `handle_new_user()` - Crear Perfil al Registrarse
```sql
Trigger: on_auth_user_created
Tabla: auth.users
Evento: AFTER INSERT
Acción: Crea automáticamente un perfil en public.profiles
```

#### 2. `handle_updated_at()` - Actualizar Timestamp
```sql
Trigger: set_updated_at
Tabla: public.profiles
Evento: BEFORE UPDATE
Acción: Actualiza updated_at automáticamente
```

#### 3. `log_user_login()` - Registrar Login
```sql
Trigger: on_user_login
Tabla: public.profiles
Evento: AFTER UPDATE
Acción: Registra login en audit_logs
```

### Funciones Helper

#### `is_admin(user_id UUID)`
Verifica si un usuario es admin.

```sql
SELECT public.is_admin('user-uuid-here');
-- Retorna: true/false
```

#### `has_permission(user_id UUID, required_role TEXT)`
Verifica permisos por jerarquía.

```sql
SELECT public.has_permission('user-uuid', 'manager');
-- Retorna: true si el usuario es manager o admin
```

#### `get_user_stats()`
Obtiene estadísticas de usuarios.

```sql
SELECT * FROM public.get_user_stats();
-- Retorna: total_users, active_users, admins, managers, operators, new_users_today
```

---

## 🔄 Configuración de Realtime

### Tablas con Realtime Habilitado

✅ **`profiles`** - Sincronización automática de usuarios

Para habilitar más tablas:

```sql
-- Habilitar Realtime para user_sessions
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_sessions;

-- Habilitar Realtime para audit_logs
ALTER PUBLICATION supabase_realtime ADD TABLE public.audit_logs;
```

### Verificar Realtime

1. Ve a **Database → Replication** en Supabase
2. Verifica que `profiles` esté en la lista
3. Estado debe ser **"Enabled"**

---

## 👤 Crear Usuario Admin

### Opción 1: Desde la UI (Recomendado)

1. **Registra un usuario** en tu app
2. Ve a **SQL Editor** en Supabase
3. Ejecuta:

```sql
-- Cambiar el email por el tuyo
UPDATE public.profiles 
SET role = 'admin' 
WHERE email = 'tu-email@example.com';
```

### Opción 2: Desde Authentication

1. Ve a **Authentication → Users** en Supabase
2. Click en **"Add user"**
3. Ingresa email y password
4. Confirma el email automáticamente
5. Luego ejecuta el UPDATE de arriba

### Verificar Admin

```sql
SELECT id, email, role, created_at 
FROM public.profiles 
WHERE role = 'admin';
```

---

## ✅ Verificación

### Checklist de Verificación

```sql
-- 1. Verificar tablas creadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('profiles', 'user_sessions', 'audit_logs', 'rate_limits');
-- Debe retornar 4 filas

-- 2. Verificar RLS habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
-- rowsecurity debe ser 't' (true)

-- 3. Verificar policies
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public';
-- Debe retornar múltiples policies

-- 4. Verificar triggers
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public';
-- Debe retornar 3 triggers

-- 5. Verificar funciones
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_type = 'FUNCTION';
-- Debe retornar 5 funciones

-- 6. Verificar Realtime
SELECT schemaname, tablename 
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime';
-- Debe incluir 'profiles'
```

---

## 🐛 Troubleshooting

### Error: "permission denied for schema public"

**Solución:**
```sql
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
```

### Error: "relation already exists"

**Causa:** Ya ejecutaste el schema antes.

**Solución:** Eliminar y recrear:
```sql
-- ⚠️ CUIDADO: Esto elimina TODOS los datos
DROP TABLE IF EXISTS public.rate_limits CASCADE;
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.user_sessions CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Luego ejecutar schema.sql de nuevo
```

### Error: "function already exists"

**Solución:**
```sql
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.handle_updated_at() CASCADE;
DROP FUNCTION IF EXISTS public.log_user_login() CASCADE;
DROP FUNCTION IF EXISTS public.is_admin(UUID) CASCADE;
DROP FUNCTION IF EXISTS public.has_permission(UUID, TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.get_user_stats() CASCADE;

-- Luego ejecutar schema.sql de nuevo
```

### Realtime no funciona

1. Verificar que la tabla esté en la publicación:
```sql
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
```

2. Si no está, agregar:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
```

3. Reiniciar el cliente de Supabase en tu app

### Usuario no se crea automáticamente

**Causa:** El trigger no está funcionando.

**Solución:**
```sql
-- Verificar que el trigger existe
SELECT * FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

-- Si no existe, recrear:
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

---

## 📊 Queries Útiles

### Ver todos los usuarios
```sql
SELECT id, email, role, is_active, created_at 
FROM public.profiles 
ORDER BY created_at DESC;
```

### Ver sesiones activas
```sql
SELECT 
  s.id,
  p.email,
  s.ip_address,
  s.started_at,
  s.last_activity_at
FROM public.user_sessions s
JOIN public.profiles p ON s.user_id = p.id
WHERE s.is_active = true
ORDER BY s.last_activity_at DESC;
```

### Ver últimos logins
```sql
SELECT 
  user_email,
  action,
  created_at,
  metadata->>'sign_in_count' as sign_in_count
FROM public.audit_logs
WHERE action = 'login'
ORDER BY created_at DESC
LIMIT 10;
```

### Ver rate limits activos
```sql
SELECT 
  identifier,
  action,
  attempts,
  max_attempts,
  is_blocked,
  blocked_until
FROM public.rate_limits
WHERE is_blocked = true OR attempts > 0
ORDER BY window_start DESC;
```

### Estadísticas de usuarios
```sql
SELECT * FROM public.get_user_stats();
```

---

## 🎯 Próximos Pasos

1. ✅ Ejecutar `schema.sql`
2. ✅ Verificar que todo se creó correctamente
3. ✅ Crear usuario admin
4. ✅ Probar login en la app
5. ✅ Verificar que el perfil se crea automáticamente
6. ✅ Probar Realtime en la página de usuarios

---

## 📚 Referencias

- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- [PostgreSQL Triggers](https://www.postgresql.org/docs/current/sql-createtrigger.html)
- [PostgreSQL Functions](https://www.postgresql.org/docs/current/sql-createfunction.html)

---

**Última actualización**: 9 de Noviembre, 2025  
**Versión del Schema**: 1.0.0
