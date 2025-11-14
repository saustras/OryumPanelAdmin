# 🔐 Sistema de Autenticación - Orium Admin Panel

## Arquitectura Implementada

### Stack Tecnológico
- **Supabase Auth**: Autenticación y gestión de usuarios
- **Zustand**: State management con persistencia
- **Redis**: Rate limiting y cache
- **DOMPurify**: Sanitización de inputs
- **Pino**: Logging estructurado

---

## 📁 Estructura de Archivos

```
src/
├── types/
│   └── auth.ts                    # Tipos TypeScript para auth
├── utils/
│   ├── sanitize.ts                # Sanitización y validación
│   └── rate-limiter.ts            # Rate limiting con Redis
├── services/
│   └── auth.service.ts            # Lógica de negocio de auth
├── store/
│   └── auth.store.ts              # Zustand store con persist
├── hooks/
│   └── useAuth.ts                 # Custom hooks
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.tsx     # HOC para rutas protegidas
│   └── features/auth/
│       ├── LoginForm.tsx          # Formulario de login
│       └── RegisterForm.tsx       # Formulario de registro
└── pages/
    └── AuthPage.tsx               # Página principal de auth
```

---

## 🔑 Características Implementadas

### ✅ Autenticación
- [x] Login con email/password
- [x] Registro de usuarios
- [x] Logout
- [x] Persistencia de sesión (localStorage)
- [x] Auto-refresh de tokens
- [x] Email de confirmación (Supabase)

### ✅ Seguridad
- [x] **Rate Limiting**: 5 intentos/15min (login), 3 intentos/hora (registro)
- [x] **Input Sanitization**: DOMPurify + validación custom
- [x] **Password Validation**: Min 8 chars, 1 mayúscula, 1 minúscula, 1 número
- [x] **Email Validation**: Regex + sanitización
- [x] **RBAC**: Roles (admin, manager, operator) con jerarquía

### ✅ UX/UI
- [x] Formularios con validación en tiempo real
- [x] Mensajes de error descriptivos
- [x] Loading states
- [x] Animaciones suaves
- [x] Responsive design

---

## 🚀 Uso

### 1. Login

```tsx
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { login, loading, isAuthenticated } = useAuth();

  const handleLogin = async () => {
    const { success, error } = await login({
      email: 'user@example.com',
      password: 'SecurePass123',
    });

    if (success) {
      console.log('Login exitoso');
    } else {
      console.error(error?.message);
    }
  };

  return (
    <button onClick={handleLogin} disabled={loading}>
      {loading ? 'Cargando...' : 'Iniciar Sesión'}
    </button>
  );
}
```

### 2. Registro

```tsx
const { register } = useAuth();

const handleRegister = async () => {
  const { success, error } = await register({
    email: 'newuser@example.com',
    password: 'SecurePass123',
    full_name: 'Juan Pérez',
  });

  if (success) {
    console.log('Revisa tu email para confirmar');
  }
};
```

### 3. Proteger Rutas

```tsx
import { ProtectedRoute } from '@/components/auth';

function AdminPage() {
  return (
    <ProtectedRoute requiredRole="admin">
      <div>Solo admins pueden ver esto</div>
    </ProtectedRoute>
  );
}
```

### 4. Verificar Permisos

```tsx
import { usePermission } from '@/hooks/useAuth';

function MyComponent() {
  const { hasPermission } = usePermission('manager');

  if (!hasPermission) {
    return <div>No tienes permisos</div>;
  }

  return <div>Contenido para managers</div>;
}
```

---

## 🔒 Rate Limiting

### Configuración

```typescript
// Login: 5 intentos cada 15 minutos
export const loginRateLimiter = new RateLimiter({
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
  blockDurationMs: 30 * 60 * 1000, // 30 min de bloqueo
});

// Registro: 3 intentos cada hora
export const registerRateLimiter = new RateLimiter({
  maxAttempts: 3,
  windowMs: 60 * 60 * 1000,
  blockDurationMs: 2 * 60 * 60 * 1000, // 2 horas de bloqueo
});
```

### Uso Manual

```typescript
import { loginRateLimiter } from '@/utils/rate-limiter';

const result = await loginRateLimiter.check('user@example.com', 'login');

if (!result.allowed) {
  console.log(`Bloqueado hasta: ${result.resetAt}`);
  console.log(`Intentos restantes: ${result.remaining}`);
}
```

---

## 🧹 Sanitización

### Funciones Disponibles

```typescript
import {
  sanitizeInput,
  sanitizeEmail,
  sanitizeHtml,
  isValidEmail,
  isStrongPassword,
} from '@/utils/sanitize';

// Sanitizar input general
const clean = sanitizeInput('<script>alert("xss")</script>'); // ""

// Validar email
const valid = isValidEmail('user@example.com'); // true

// Validar password
const strong = isStrongPassword('Weak123'); // true
const weak = isStrongPassword('weak'); // false

// Sanitizar HTML
const safeHtml = sanitizeHtml('<b>Bold</b><script>bad</script>'); // "<b>Bold</b>"
```

---

## 👥 RBAC (Role-Based Access Control)

### Jerarquía de Roles

```
admin (nivel 3)
  ↓
manager (nivel 2)
  ↓
operator (nivel 1)
```

### Verificación

```typescript
const { checkPermission } = useAuthStore();

// Admin puede acceder a todo
checkPermission('admin'); // true si user.role >= admin

// Manager puede acceder a manager y operator
checkPermission('manager'); // true si user.role >= manager

// Operator solo a operator
checkPermission('operator'); // true si user.role >= operator
```

---

## 📊 Logging

Todos los eventos de autenticación se registran con Pino:

```typescript
// Login exitoso
logger.info({ userId, email, role }, 'User logged in successfully');

// Login fallido
logger.warn({ email, error }, 'Login failed');

// Rate limit excedido
logger.warn({ identifier, attempts }, 'Rate limit exceeded - user blocked');

// Registro exitoso
logger.info({ userId, email }, 'User registered successfully');
```

---

## 🗄️ Base de Datos (Supabase)

### Tabla `profiles`

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'operator',
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

---

## 🧪 Testing

### Ejemplo de Test

```typescript
import { describe, it, expect } from 'vitest';
import { authService } from '@/services/auth.service';

describe('AuthService', () => {
  it('should validate email format', async () => {
    const { error } = await authService.login({
      email: 'invalid-email',
      password: 'test',
    });

    expect(error?.code).toBe('INVALID_EMAIL');
  });

  it('should enforce strong passwords', async () => {
    const { error } = await authService.register({
      email: 'test@example.com',
      password: 'weak',
      full_name: 'Test User',
    });

    expect(error?.code).toBe('WEAK_PASSWORD');
  });
});
```

---

## 🔧 Configuración

### Variables de Entorno Requeridas

```env
# Supabase
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...

# Redis (para rate limiting)
VITE_REDIS_HOST=localhost
VITE_REDIS_PORT=6379
VITE_REDIS_PASSWORD=your-password
VITE_REDIS_DB=0
```

---

## 📈 Próximas Mejoras

- [ ] OAuth providers (Google, GitHub)
- [ ] Two-Factor Authentication (2FA)
- [ ] Password reset flow
- [ ] Session management dashboard
- [ ] Audit logs
- [ ] IP-based rate limiting
- [ ] Device fingerprinting

---

## 🐛 Troubleshooting

### Error: "Rate limit exceeded"
**Solución**: Espera el tiempo indicado o resetea manualmente:
```typescript
await loginRateLimiter.reset('user@example.com', 'login');
```

### Error: "Supabase not configured"
**Solución**: Verifica que las variables de entorno estén configuradas correctamente.

### Error: "Redis connection failed"
**Solución**: El rate limiting funcionará en modo "fail open" (permite acceso por defecto).

---

## 📚 Referencias

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Zustand Docs](https://docs.pmnd.rs/zustand)
- [DOMPurify](https://github.com/cure53/DOMPurify)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
