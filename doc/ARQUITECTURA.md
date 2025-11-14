# 🏗️ ARQUITECTURA DEL SISTEMA - ORIUM ADMIN PANEL

## Visión General

Panel de administración empresarial SaaS para gestionar múltiples asistentes de IA, WhatsApp Business, inventarios dinámicos, citas y compras.

### Características Principales
- **Multi-tenancy**: Gestión de múltiples IAs con inventarios independientes
- **WhatsApp Integration**: Conexión directa con clientes
- **Cache Inteligente**: Redis en 3 niveles (Browser + Redis + CDN)
- **Monitoreo 360°**: Prometheus + Grafana + Sentry
- **Seguridad Enterprise**: Snyk + Rate Limiting + RBAC + RLS
- **Componentes Globales**: Sistema atómico 100% reutilizable
- **Performance**: Lighthouse >90, FCP <1.5s

---

## Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER                              │
│              React 18 + Vite + TypeScript + Zustand                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  Dashboard   │  │ AI Manager   │  │  Inventory   │             │
│  │  Metrics     │  │  WhatsApp    │  │ Appointments │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓ HTTPS/WSS
┌─────────────────────────────────────────────────────────────────────┐
│                    CACHE & PERFORMANCE LAYER                        │
│                        Redis 7.x + CDN                              │
│  ┌──────────────────────────────────────────────────────────┐      │
│  │  Query Cache │ Session Store │ Rate Limiting │ Pub/Sub  │      │
│  └──────────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      DATABASE & AUTH LAYER                          │
│                    Supabase (PostgreSQL + Auth)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  PostgreSQL  │  │ Auth + RLS   │  │   Storage    │             │
│  │   + Indexes  │  │   + RBAC     │  │   (Images)   │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SERVICES                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   WhatsApp   │  │   Chatbot    │  │   Payment    │             │
│  │   Service    │  │   Service    │  │   Service    │             │
│  │   (Node.js)  │  │  (Python +   │  │  (Stripe/    │             │
│  │              │  │  LangChain)  │  │  MercadoPago)│             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│                   OBSERVABILITY & SECURITY                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  Prometheus  │  │   Grafana    │  │    Sentry    │             │
│  │  (Metrics)   │  │ (Dashboards) │  │   (Errors)   │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │    Snyk      │  │  Loki/ELK    │  │   GitHub     │             │
│  │  (Security)  │  │    (Logs)    │  │   Actions    │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Principios Arquitectónicos

### 1. Separation of Concerns
- Frontend completamente desacoplado del backend
- Microservicios independientes (WhatsApp, Chatbot, Payments)
- Capas claras: Presentación → Lógica → Datos

### 2. Cache-First Strategy
- Browser Cache: Service Worker para assets
- Redis Cache: Queries, sesiones, rate limiting
- CDN Cache: Assets estáticos

### 3. Security by Design
- RLS (Row Level Security) en todas las tablas
- RBAC (Role-Based Access Control) granular
- Rate limiting por endpoint
- Input sanitization con DOMPurify
- Auditorías automáticas con Snyk

### 4. Observability Total
- **Métricas**: Prometheus + Grafana
- **Errores**: Sentry con replays
- **Logs**: Winston + Loki
- **APM**: Sentry Performance

### 5. Scalability
- Arquitectura horizontal escalable
- Redis para distributed caching
- CDN para assets
- Connection pooling

### 6. Resilience
- Circuit Breaker pattern
- Retry logic con exponential backoff
- Fallback strategies
- Graceful degradation

---

## Stack Tecnológico Detallado

### Frontend Core
```json
{
  "framework": "React 18.2",
  "language": "TypeScript 5.0",
  "build_tool": "Vite 5.x",
  "routing": "React Router v6",
  "state_management": "Zustand 4.x",
  "forms": "React Hook Form + Zod",
  "data_fetching": "@tanstack/react-query",
  "animations": "Framer Motion 10.x",
  "styling": "TailwindCSS 3.4",
  "icons": "Lucide React",
  "charts": "Recharts"
}
```

### Backend & Services
```json
{
  "database": "Supabase (PostgreSQL 15)",
  "auth": "Supabase Auth",
  "storage": "Supabase Storage",
  "cache": "Redis 7.x",
  "realtime": "Supabase Realtime"
}
```

### Observability
```json
{
  "metrics": "Prometheus",
  "dashboards": "Grafana Cloud",
  "error_tracking": "Sentry",
  "logging": "Winston + Loki",
  "apm": "Sentry Performance"
}
```

### Security
```json
{
  "vulnerability_scanning": "Snyk",
  "rate_limiting": "Redis-based",
  "rbac": "Custom implementation",
  "sanitization": "DOMPurify",
  "security_headers": "Helmet.js"
}
```

### Development
```json
{
  "testing": "Vitest",
  "component_testing": "@testing-library/react",
  "e2e": "Playwright",
  "storybook": "Storybook 7.x",
  "linting": "ESLint",
  "formatting": "Prettier",
  "ci_cd": "GitHub Actions"
}
```

---

## Modelo de Datos

### Tablas Principales

#### profiles
```sql
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT CHECK (role IN ('admin', 'manager', 'operator')),
  company_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### ai_assistants
```sql
CREATE TABLE public.ai_assistants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  business_name TEXT,
  current_inventory_id UUID REFERENCES public.inventories,
  whatsapp_connected BOOLEAN DEFAULT FALSE,
  status TEXT CHECK (status IN ('active', 'inactive', 'training')),
  config JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### inventories
```sql
CREATE TABLE public.inventories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### products
```sql
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id UUID REFERENCES public.inventories NOT NULL,
  category_id UUID REFERENCES public.categories,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INTEGER DEFAULT 0,
  sku TEXT,
  images TEXT[],
  is_available BOOLEAN DEFAULT TRUE,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### purchases
```sql
CREATE TABLE public.purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ai_assistant_id UUID REFERENCES public.ai_assistants NOT NULL,
  customer_name TEXT,
  customer_phone TEXT,
  items JSONB NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'completed', 'cancelled')),
  payment_method TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### appointments
```sql
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ai_assistant_id UUID REFERENCES public.ai_assistants NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  appointment_date TIMESTAMPTZ NOT NULL,
  duration INTEGER DEFAULT 60,
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  google_event_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Sistema de Cache

### Estrategia en 3 Niveles

#### 1. Browser Cache (Service Worker)
- Assets estáticos (JS, CSS, images)
- Cache-First strategy
- Invalidación automática por versión

#### 2. Redis Cache
```typescript
// Query cache
const data = await cacheService.cacheQuery(
  'products:inventory_123',
  () => fetchProducts('inventory_123'),
  3600 // 1 hora TTL
);

// Session store
await redis.set(`session:${userId}`, userData, 'EX', 86400);

// Rate limiting
const allowed = await checkRateLimit(`auth:${ip}`, 5, 900);
```

#### 3. CDN Cache
- Imágenes de productos
- Assets públicos
- Cache-Control headers configurados

### TTL por Tipo de Dato
```typescript
const cacheTTL = {
  dashboard_metrics: 300,     // 5 minutos
  ai_list: 1800,              // 30 minutos
  products: 3600,             // 1 hora
  categories: 7200,           // 2 horas
  user_profile: 86400,        // 24 horas
};
```

---

## Seguridad

### RBAC (Role-Based Access Control)

#### Roles
```typescript
type Role = 'admin' | 'manager' | 'operator';

const rolePermissions: Record<Role, Permission[]> = {
  admin: ['*'], // Todos los permisos
  manager: [
    'ai:create', 'ai:read', 'ai:update',
    'inventory:*',
    'purchase:read', 'purchase:manage',
    'appointment:*',
    'analytics:view',
  ],
  operator: [
    'ai:read',
    'inventory:read',
    'purchase:read',
    'appointment:*',
  ],
};
```

### Rate Limiting
```typescript
const rateLimits = {
  auth: { requests: 5, window: 900 },      // 5 req/15min
  api: { requests: 100, window: 60 },      // 100 req/min
  upload: { requests: 20, window: 3600 },  // 20 req/hora
};
```

### RLS (Row Level Security)
```sql
-- Usuarios solo ven sus propias IAs
CREATE POLICY "Users can view own AIs"
  ON public.ai_assistants FOR SELECT
  USING (auth.uid() = user_id);

-- Usuarios solo modifican sus propios datos
CREATE POLICY "Users can update own AIs"
  ON public.ai_assistants FOR UPDATE
  USING (auth.uid() = user_id);
```

---

## Monitoreo y Observabilidad

### Métricas de Prometheus

#### Métricas HTTP
```typescript
const httpMetrics = {
  requestDuration: new Histogram({
    name: 'http_request_duration_seconds',
    labelNames: ['method', 'route', 'status_code'],
  }),
  requestTotal: new Counter({
    name: 'http_requests_total',
    labelNames: ['method', 'route', 'status_code'],
  }),
};
```

#### Métricas de Negocio
```typescript
const businessMetrics = {
  aiAssistantsActive: new Gauge({
    name: 'ai_assistants_active_total',
  }),
  purchasesTotal: new Counter({
    name: 'purchases_total',
    labelNames: ['status', 'payment_method'],
  }),
  appointmentsScheduled: new Gauge({
    name: 'appointments_scheduled_total',
  }),
};
```

#### Métricas de Cache
```typescript
const cacheMetrics = {
  hits: new Counter({
    name: 'cache_hits_total',
    labelNames: ['cache_key'],
  }),
  misses: new Counter({
    name: 'cache_misses_total',
    labelNames: ['cache_key'],
  }),
};
```

### Dashboards de Grafana

#### Dashboard Principal
- Request rate (req/s)
- Response time (p50, p95, p99)
- Error rate (%)
- Cache hit rate (%)
- Active users
- Business metrics

### Alertas Críticas
```yaml
- alert: HighErrorRate
  expr: rate(http_request_errors_total[5m]) > 0.05
  severity: critical

- alert: SlowResponseTime
  expr: histogram_quantile(0.95, http_request_duration_seconds) > 2
  severity: warning

- alert: LowCacheHitRate
  expr: cache_hit_rate < 0.7
  severity: warning
```

---

## Performance

### Objetivos
- **Lighthouse Score**: > 90
- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **Bundle Size**: < 200KB gzipped

### Optimizaciones
1. **Code Splitting**: Lazy loading por ruta
2. **Image Optimization**: WebP + lazy loading
3. **Virtual Scrolling**: Para listas >100 items
4. **React Query**: Caching inteligente
5. **Bundle Analysis**: Tree shaking automático

---

## Deployment

### Ambientes
- **Development**: localhost:5173
- **Staging**: staging.orium.app
- **Production**: orium.app

### CI/CD Pipeline
```yaml
Trigger → Lint → Test → Security Scan → Build → Deploy
```

### Hosting
- **Frontend**: Vercel / Netlify
- **Database**: Supabase Cloud
- **Cache**: Redis Cloud
- **Monitoring**: Grafana Cloud
- **Errors**: Sentry Cloud

---

**Última Actualización**: Noviembre 2025  
**Versión**: 2.0.0 Enterprise Edition
