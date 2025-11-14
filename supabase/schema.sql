-- ============================================
-- ORIUM ADMIN PANEL - SUPABASE SCHEMA
-- ============================================
-- Este archivo contiene el esquema completo de base de datos
-- Ejecutar en Supabase SQL Editor en orden

-- ============================================
-- 1. EXTENSIONES
-- ============================================

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- 2. TABLA PROFILES (Perfiles de Usuario)
-- ============================================

CREATE TABLE IF NOT EXISTS public.profiles (
  -- Identificación
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Información básica
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  
  -- Rol y permisos
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'manager', 'operator')),
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_sign_in_at TIMESTAMPTZ,
  
  -- Constraints
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON public.profiles(is_active);

-- Comentarios
COMMENT ON TABLE public.profiles IS 'Perfiles de usuario con información extendida';
COMMENT ON COLUMN public.profiles.role IS 'Rol del usuario: admin (nivel 3), manager (nivel 2), operator (nivel 1)';
COMMENT ON COLUMN public.profiles.metadata IS 'Datos adicionales en formato JSON';

-- ============================================
-- 3. TABLA USER_SESSIONS (Historial de Sesiones)
-- ============================================

CREATE TABLE IF NOT EXISTS public.user_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Información de sesión
  session_token TEXT,
  ip_address INET,
  user_agent TEXT,
  device_info JSONB DEFAULT '{}'::jsonb,
  
  -- Ubicación (opcional)
  country TEXT,
  city TEXT,
  
  -- Timestamps
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  last_activity_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Estado
  is_active BOOLEAN DEFAULT true
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_started_at ON public.user_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_sessions_is_active ON public.user_sessions(is_active);

COMMENT ON TABLE public.user_sessions IS 'Historial de sesiones de usuario para auditoría';

-- ============================================
-- 4. TABLA AUDIT_LOGS (Logs de Auditoría)
-- ============================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Usuario que realizó la acción
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  user_email TEXT,
  user_role TEXT,
  
  -- Acción
  action TEXT NOT NULL, -- 'create', 'update', 'delete', 'login', 'logout', etc.
  resource_type TEXT NOT NULL, -- 'user', 'post', 'setting', etc.
  resource_id TEXT,
  
  -- Detalles
  old_values JSONB,
  new_values JSONB,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Contexto
  ip_address INET,
  user_agent TEXT,
  
  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON public.audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

COMMENT ON TABLE public.audit_logs IS 'Registro de auditoría de todas las acciones en el sistema';

-- ============================================
-- 5. TABLA RATE_LIMITS (Rate Limiting)
-- ============================================

CREATE TABLE IF NOT EXISTS public.rate_limits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Identificador (IP, user_id, etc.)
  identifier TEXT NOT NULL,
  action TEXT NOT NULL, -- 'login', 'register', 'api_call', etc.
  
  -- Contadores
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER NOT NULL,
  
  -- Timestamps
  window_start TIMESTAMPTZ DEFAULT NOW(),
  window_end TIMESTAMPTZ NOT NULL,
  blocked_until TIMESTAMPTZ,
  
  -- Estado
  is_blocked BOOLEAN DEFAULT false,
  
  -- Constraint único por identificador y acción
  UNIQUE(identifier, action)
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_rate_limits_identifier ON public.rate_limits(identifier);
CREATE INDEX IF NOT EXISTS idx_rate_limits_action ON public.rate_limits(action);
CREATE INDEX IF NOT EXISTS idx_rate_limits_blocked_until ON public.rate_limits(blocked_until);

COMMENT ON TABLE public.rate_limits IS 'Control de rate limiting para prevenir abuso';

-- ============================================
-- 6. FUNCIONES Y TRIGGERS
-- ============================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para profiles
DROP TRIGGER IF EXISTS set_updated_at ON public.profiles;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Función para crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, email_verified)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NULL),
    NEW.email_confirmed_at IS NOT NULL
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para crear perfil al registrar usuario
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Función para registrar login en audit_logs
CREATE OR REPLACE FUNCTION public.log_user_login()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.last_sign_in_at IS NOT NULL AND 
     (OLD.last_sign_in_at IS NULL OR NEW.last_sign_in_at > OLD.last_sign_in_at) THEN
    
    INSERT INTO public.audit_logs (
      user_id,
      user_email,
      action,
      resource_type,
      resource_id,
      metadata
    ) VALUES (
      NEW.id,
      NEW.email,
      'login',
      'user',
      NEW.id::text,
      jsonb_build_object(
        'last_sign_in_at', NEW.last_sign_in_at,
        'sign_in_count', COALESCE((NEW.raw_app_meta_data->>'sign_in_count')::int, 0)
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para log de login
DROP TRIGGER IF EXISTS on_user_login ON public.profiles;
CREATE TRIGGER on_user_login
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.log_user_login();

-- ============================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLICIES PARA PROFILES
-- ============================================

-- Usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Admins pueden ver todos los perfiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Managers pueden ver perfiles de operators
CREATE POLICY "Managers can view operators"
  ON public.profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() 
      AND p.role IN ('admin', 'manager')
      AND profiles.role IN ('operator', 'manager')
    )
  );

-- Usuarios pueden actualizar su propio perfil (excepto role)
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id 
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
  );

-- Solo admins pueden cambiar roles
CREATE POLICY "Admins can update any profile"
  ON public.profiles
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Solo admins pueden crear usuarios
CREATE POLICY "Admins can insert profiles"
  ON public.profiles
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Solo admins pueden eliminar usuarios
CREATE POLICY "Admins can delete profiles"
  ON public.profiles
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- POLICIES PARA USER_SESSIONS
-- ============================================

-- Usuarios pueden ver sus propias sesiones
CREATE POLICY "Users can view own sessions"
  ON public.user_sessions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Admins pueden ver todas las sesiones
CREATE POLICY "Admins can view all sessions"
  ON public.user_sessions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Sistema puede insertar sesiones
CREATE POLICY "System can insert sessions"
  ON public.user_sessions
  FOR INSERT
  WITH CHECK (true);

-- Usuarios pueden actualizar sus propias sesiones
CREATE POLICY "Users can update own sessions"
  ON public.user_sessions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- ============================================
-- POLICIES PARA AUDIT_LOGS
-- ============================================

-- Solo admins pueden ver audit logs
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Sistema puede insertar logs (sin restricción)
CREATE POLICY "System can insert audit logs"
  ON public.audit_logs
  FOR INSERT
  WITH CHECK (true);

-- Nadie puede actualizar o eliminar logs (inmutables)
-- No crear policies de UPDATE o DELETE

-- ============================================
-- POLICIES PARA RATE_LIMITS
-- ============================================

-- Sistema puede hacer todo con rate_limits
CREATE POLICY "System can manage rate limits"
  ON public.rate_limits
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- ============================================
-- 8. FUNCIONES HELPER
-- ============================================

-- Función para verificar si un usuario es admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para verificar permisos por jerarquía
CREATE OR REPLACE FUNCTION public.has_permission(
  user_id UUID,
  required_role TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  user_role TEXT;
  role_hierarchy JSONB := '{"operator": 1, "manager": 2, "admin": 3}'::jsonb;
BEGIN
  SELECT role INTO user_role FROM public.profiles WHERE id = user_id;
  
  RETURN (role_hierarchy->>user_role)::int >= (role_hierarchy->>required_role)::int;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para obtener estadísticas de usuarios
CREATE OR REPLACE FUNCTION public.get_user_stats()
RETURNS TABLE (
  total_users BIGINT,
  active_users BIGINT,
  admins BIGINT,
  managers BIGINT,
  operators BIGINT,
  new_users_today BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT as total_users,
    COUNT(*) FILTER (WHERE is_active = true)::BIGINT as active_users,
    COUNT(*) FILTER (WHERE role = 'admin')::BIGINT as admins,
    COUNT(*) FILTER (WHERE role = 'manager')::BIGINT as managers,
    COUNT(*) FILTER (WHERE role = 'operator')::BIGINT as operators,
    COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE)::BIGINT as new_users_today
  FROM public.profiles;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 9. DATOS INICIALES (SEED)
-- ============================================

-- Insertar usuario admin inicial (CAMBIAR EMAIL Y PASSWORD)
-- Nota: Primero debes crear el usuario en Supabase Auth, luego actualizar su rol aquí

-- Ejemplo de cómo actualizar un usuario a admin después de registrarse:
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'tu-email@example.com';

-- ============================================
-- 10. HABILITAR REALTIME
-- ============================================

-- Habilitar Realtime para profiles
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;

-- Habilitar Realtime para user_sessions (opcional)
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.user_sessions;

-- Habilitar Realtime para audit_logs (opcional)
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.audit_logs;

-- ============================================
-- FIN DEL SCHEMA
-- ============================================

-- Verificar que todo se creó correctamente
SELECT 
  'Tablas creadas' as status,
  COUNT(*) as count
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('profiles', 'user_sessions', 'audit_logs', 'rate_limits');
