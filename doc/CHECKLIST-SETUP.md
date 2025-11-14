# ✅ CHECKLIST DE SETUP INICIAL - ORIUM ADMIN PANEL

## Guía Completa de Configuración Paso a Paso

---

## 📋 FASE 0: PRE-REQUISITOS (Día 0)

### Cuentas y Servicios Externos

#### Supabase (Database + Auth + Storage)
- [ ] Crear cuenta en [supabase.com](https://supabase.com)
- [ ] Crear nuevo proyecto
- [ ] Guardar URL del proyecto: `https://xxx.supabase.co`
- [ ] Guardar `anon` key desde Settings → API
- [ ] Guardar `service_role` key (NO compartir)

#### Redis Cloud (Cache)
- [ ] Crear cuenta en [redis.com/cloud](https://redis.com/try-free)
- [ ] Crear database (30MB free tier es suficiente)
- [ ] Guardar hostname
- [ ] Guardar port (default: 6379)
- [ ] Guardar password

#### Sentry (Error Tracking)
- [ ] Crear cuenta en [sentry.io](https://sentry.io)
- [ ] Crear nuevo proyecto (React)
- [ ] Guardar DSN

#### Grafana Cloud (Dashboards)
- [ ] Crear cuenta en [grafana.com](https://grafana.com/auth/sign-up/create-user)
- [ ] Crear stack gratuito
- [ ] Guardar URL del stack
- [ ] Crear API key

#### Snyk (Security Scanning)
- [ ] Crear cuenta en [snyk.io](https://snyk.io)
- [ ] Conectar repositorio GitHub
- [ ] Guardar token de API

#### GitHub
- [ ] Crear repositorio `orium-admin-panel`
- [ ] Configurar branch protection en `main`
- [ ] Añadir secrets en Settings → Secrets:
  - `SNYK_TOKEN`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `VERCEL_TOKEN` (si usas Vercel)

### Herramientas Locales

#### Instalaciones Requeridas
- [ ] Node.js 18+ instalado ([nodejs.org](https://nodejs.org))
- [ ] pnpm instalado: `npm install -g pnpm`
- [ ] Git configurado con tu email y nombre
- [ ] VS Code instalado

#### Extensiones VS Code Recomendadas
- [ ] ESLint (`dbaeumer.vscode-eslint`)
- [ ] Prettier (`esbenp.prettier-vscode`)
- [ ] Tailwind CSS IntelliSense (`bradlc.vscode-tailwindcss`)
- [ ] TypeScript (`ms-vscode.vscode-typescript-next`)
- [ ] Error Lens (`usernamehm.errorlens`)
- [ ] GitLens (`eamodio.gitlens`)
- [ ] Thunder Client o Postman (para testing API)

---

## 🚀 FASE 1: INICIALIZACIÓN DEL PROYECTO (Día 1)

### 1. Crear Proyecto Base

```bash
# Crear proyecto con Vite
npm create vite@latest orium-admin -- --template react-ts
cd orium-admin

# Inicializar git
git init
git add .
git commit -m "Initial commit"

# Conectar con GitHub
git remote add origin https://github.com/tu-usuario/orium-admin.git
git push -u origin main
```

### 2. Instalar Dependencias Core

```bash
# Core dependencies
pnpm add zustand react-router-dom @supabase/supabase-js
pnpm add framer-motion clsx tailwind-merge
pnpm add lucide-react date-fns

# Cache & Performance
pnpm add ioredis @tanstack/react-query @tanstack/react-virtual

# Monitoring & Observability
pnpm add @sentry/react @sentry/tracing prom-client
pnpm add winston winston-loki

# Security
pnpm add dompurify
pnpm add -D @types/dompurify

# Forms & Validation
pnpm add react-hook-form zod @hookform/resolvers

# UI Libraries
pnpm add recharts react-big-calendar

# Dev dependencies
pnpm add -D tailwindcss postcss autoprefixer
pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom
pnpm add -D @playwright/test
pnpm add -D eslint prettier @types/node
pnpm add -D @vitejs/plugin-react
pnpm add -D vite-plugin-compression
pnpm add -D snyk
```

### 3. Configurar Tailwind CSS

```bash
npx tailwindcss init -p
```

Editar `tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff5f0',
          100: '#ffe8db',
          500: '#ff5100',
          600: '#e64900',
          700: '#cc4000',
        },
        neutral: {
          50: '#f5f5f5',
          800: '#272727',
          900: '#1a1a1a',
        },
      },
    },
  },
  plugins: [],
}
```

### 4. Configurar ESLint y Prettier

Crear `.eslintrc.json`:
```json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react-hooks/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }]
  }
}
```

Crear `.prettierrc`:
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

---

## 🔧 FASE 2: CONFIGURACIÓN DE SERVICIOS (Día 1-2)

### 1. Configurar Variables de Entorno

Crear `.env.example`:
```env
# Supabase
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...

# Redis
VITE_REDIS_HOST=redis-xxx.cloud.redislabs.com
VITE_REDIS_PORT=6379
VITE_REDIS_PASSWORD=xxx

# Sentry
VITE_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
VITE_SENTRY_ENV=development

# Monitoring
VITE_GRAFANA_URL=https://xxx.grafana.net
VITE_PROMETHEUS_ENDPOINT=/api/metrics

# External Services (configurar más tarde)
VITE_WHATSAPP_SERVICE_URL=http://localhost:3001
VITE_CHATBOT_SERVICE_URL=http://localhost:3002

# App Config
VITE_APP_VERSION=1.0.0
VITE_ENV=development
```

Crear `.env.local` (copiar de `.env.example` y rellenar valores reales):
```bash
cp .env.example .env.local
# Editar .env.local con tus valores reales
```

Añadir a `.gitignore`:
```
.env.local
.env.production
```

### 2. Configurar Supabase

Crear `src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 3. Configurar Redis

Crear `src/lib/redis-client.ts`:
```typescript
import { Redis } from 'ioredis';

const redis = new Redis({
  host: import.meta.env.VITE_REDIS_HOST,
  port: parseInt(import.meta.env.VITE_REDIS_PORT || '6379'),
  password: import.meta.env.VITE_REDIS_PASSWORD,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  enableOfflineQueue: false,
  maxRetriesPerRequest: 3,
});

redis.on('error', (err) => {
  console.error('Redis error:', err);
});

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

redis.on('reconnecting', () => {
  console.log('🔄 Redis reconnecting...');
});

export { redis };
```

### 4. Configurar Sentry

Crear `src/lib/sentry.ts`:
```typescript
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

export function initSentry() {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.VITE_SENTRY_ENV || 'development',
    integrations: [
      new BrowserTracing({
        tracingOrigins: ['localhost', /^\//],
      }),
      new Sentry.Replay({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    tracesSampleRate: 1.0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}
```

Modificar `src/main.tsx`:
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/global.css';
import { initSentry } from './lib/sentry';

// Inicializar Sentry
if (import.meta.env.PROD) {
  initSentry();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## 🗄️ FASE 3: CONFIGURACIÓN DE BASE DE DATOS (Día 2)

### 1. Crear Schema en Supabase

Ir a Supabase Dashboard → SQL Editor y ejecutar:

```sql
-- Habilitar extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla profiles (extiende auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT CHECK (role IN ('admin', 'manager', 'operator')) DEFAULT 'operator',
  company_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Trigger para crear profile automáticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (new.id, new.email, 'operator');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Tabla ai_assistants
CREATE TABLE public.ai_assistants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  business_name TEXT,
  current_inventory_id UUID,
  whatsapp_connected BOOLEAN DEFAULT FALSE,
  whatsapp_qr_code TEXT,
  status TEXT CHECK (status IN ('active', 'inactive', 'training')) DEFAULT 'active',
  config JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.ai_assistants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own AIs"
  ON public.ai_assistants FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own AIs"
  ON public.ai_assistants FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own AIs"
  ON public.ai_assistants FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own AIs"
  ON public.ai_assistants FOR DELETE
  USING (auth.uid() = user_id);

-- Índices para performance
CREATE INDEX idx_ai_assistants_user_id ON public.ai_assistants(user_id);
CREATE INDEX idx_ai_assistants_status ON public.ai_assistants(status);

-- Tabla inventories
CREATE TABLE public.inventories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.inventories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own inventories"
  ON public.inventories FOR ALL
  USING (auth.uid() = user_id);

-- Tabla categories
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id UUID REFERENCES public.inventories ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage categories of own inventories"
  ON public.categories FOR ALL
  USING (
    inventory_id IN (
      SELECT id FROM public.inventories WHERE user_id = auth.uid()
    )
  );

-- Tabla products
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_id UUID REFERENCES public.inventories ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES public.categories ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INTEGER DEFAULT 0,
  sku TEXT,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  is_available BOOLEAN DEFAULT TRUE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage products of own inventories"
  ON public.products FOR ALL
  USING (
    inventory_id IN (
      SELECT id FROM public.inventories WHERE user_id = auth.uid()
    )
  );

CREATE INDEX idx_products_inventory_id ON public.products(inventory_id);
CREATE INDEX idx_products_category_id ON public.products(category_id);
CREATE INDEX idx_products_sku ON public.products(sku);

-- Tabla purchases
CREATE TABLE public.purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ai_assistant_id UUID REFERENCES public.ai_assistants ON DELETE CASCADE NOT NULL,
  customer_name TEXT,
  customer_phone TEXT,
  items JSONB NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'completed', 'cancelled')) DEFAULT 'pending',
  payment_method TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view purchases of own AIs"
  ON public.purchases FOR SELECT
  USING (
    ai_assistant_id IN (
      SELECT id FROM public.ai_assistants WHERE user_id = auth.uid()
    )
  );

CREATE INDEX idx_purchases_ai_assistant_id ON public.purchases(ai_assistant_id);
CREATE INDEX idx_purchases_status ON public.purchases(status);
CREATE INDEX idx_purchases_created_at ON public.purchases(created_at DESC);

-- Tabla appointments
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ai_assistant_id UUID REFERENCES public.ai_assistants ON DELETE CASCADE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_email TEXT,
  appointment_date TIMESTAMPTZ NOT NULL,
  duration INTEGER DEFAULT 60,
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')) DEFAULT 'scheduled',
  google_event_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage appointments of own AIs"
  ON public.appointments FOR ALL
  USING (
    ai_assistant_id IN (
      SELECT id FROM public.ai_assistants WHERE user_id = auth.uid()
    )
  );

CREATE INDEX idx_appointments_ai_assistant_id ON public.appointments(ai_assistant_id);
CREATE INDEX idx_appointments_date ON public.appointments(appointment_date);
CREATE INDEX idx_appointments_status ON public.appointments(status);

-- Tabla activity_logs
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles,
  ai_assistant_id UUID REFERENCES public.ai_assistants,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activity logs"
  ON public.activity_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE INDEX idx_activity_logs_user_id ON public.activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON public.activity_logs(created_at DESC);
```

### 2. Configurar Storage Buckets

En Supabase Dashboard → Storage:

1. Crear bucket `avatars`
   - Public: Yes
   - File size limit: 2MB
   - Allowed MIME types: image/jpeg, image/png, image/webp

2. Crear bucket `product-images`
   - Public: Yes
   - File size limit: 5MB
   - Allowed MIME types: image/jpeg, image/png, image/webp

3. Configurar políticas de storage:
```sql
-- Políticas para avatars
CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

-- Políticas para product-images
CREATE POLICY "Users can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'product-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Anyone can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');
```

---

## ⚙️ FASE 4: CONFIGURACIÓN DE CI/CD (Día 2)

### 1. GitHub Actions

Crear `.github/workflows/ci.yml`:
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  lint:
    name: Lint Code
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - name: Install pnpm
        run: npm install -g pnpm
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      - name: Run ESLint
        run: pnpm run lint
      - name: Run Prettier check
        run: pnpm run format:check

  test:
    name: Run Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - name: Install pnpm
        run: npm install -g pnpm
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      - name: Run unit tests
        run: pnpm run test

  security:
    name: Security Scan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

  build:
    name: Build Application
    runs-on: ubuntu-latest
    needs: [lint, test]
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      - name: Install pnpm
        run: npm install -g pnpm
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      - name: Build
        run: pnpm run build
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist
```

### 2. Scripts en package.json

Añadir en `package.json`:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint src --ext ts,tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,json,css,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,json,css,md}\"",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  }
}
```

---

## ✅ CHECKLIST FINAL DE VERIFICACIÓN

### Antes de Comenzar Sprint 1
- [ ] Todas las cuentas de servicios creadas y configuradas
- [ ] Variables de entorno en `.env.local` con valores reales
- [ ] Proyecto compila sin errores: `pnpm run build`
- [ ] Tests básicos pasan: `pnpm run test`
- [ ] Redis conecta correctamente (verificar logs)
- [ ] Supabase conecta correctamente (probar query simple)
- [ ] Sentry captura errores (lanzar error de prueba)
- [ ] GitHub Actions pipeline configurado
- [ ] Repositorio GitHub actualizado

### Verificación de Conexiones

Test de conexiones (crear `src/utils/test-connections.ts`):
```typescript
import { supabase } from '@/lib/supabase';
import { redis } from '@/lib/redis-client';

export async function testConnections() {
  // Test Supabase
  try {
    const { data, error } = await supabase.from('profiles').select('count');
    console.log('✅ Supabase connected:', !error);
  } catch (e) {
    console.error('❌ Supabase error:', e);
  }

  // Test Redis
  try {
    await redis.ping();
    console.log('✅ Redis connected');
  } catch (e) {
    console.error('❌ Redis error:', e);
  }

  // Test Sentry (lanzar error de prueba)
  if (import.meta.env.PROD) {
    throw new Error('[TEST] Sentry connection test');
  }
}
```

---

## 🎯 PRÓXIMOS PASOS

Una vez completado este checklist:
1. ✅ Commit y push de todo el setup
2. ✅ Verificar que CI/CD pasa
3. ✅ Comenzar Sprint 1 siguiendo `ROADMAP-8-SPRINTS.md`

---

**¡Setup completado! Listo para comenzar el desarrollo 🚀**
