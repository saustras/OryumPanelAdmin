---
trigger: always_on
---

# Reglas de Diseño y Arquitectura para Windsurf

## Sistema de Diseño

### Tokens de Diseño
```typescript
// src/design/tokens/colors.ts
export const colors = {
  primary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
  },
  secondary: { /* ... */ },
  neutral: { /* ... */ },
  error: { /* ... */ },
  success: { /* ... */ },
  warning: { /* ... */ },
} as const;

// src/design/tokens/spacing.ts
export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
} as const;

// src/design/tokens/typography.ts
export const typography = {
  fontFamily: {
    sans: 'Inter, system-ui, sans-serif',
    mono: 'Fira Code, monospace',
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
  },
} as const;
```

### Uso de Tokens
- SIEMPRE usar tokens de diseño en lugar de valores hardcodeados
- Importar desde `@/design/tokens` en componentes
- Nunca usar colores hex directamente en componentes
- Mantener consistencia visual en toda la aplicación

## Arquitectura de Componentes

### Estructura Atomic Design
```
src/
├── components/
│   ├── atoms/              # Componentes base reutilizables
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.test.tsx
│   │   │   └── index.ts
│   │   ├── Input/
│   │   ├── Badge/
│   │   └── Icon/
│   ├── molecules/          # Combinaciones de átomos
│   │   ├── SearchBar/
│   │   ├── FormField/
│   │   └── Card/
│   ├── organisms/          # Componentes complejos
│   │   ├── Header/
│   │   ├── Sidebar/
│   │   └── DataTable/
│   └── features/           # Componentes por feature
│       ├── auth/
│       │   ├── components/    # Componentes específicos de auth
│       │   │   ├── LoginForm/
│       │   │   └── RegisterForm/
│       │   ├── hooks/
│       │   └── utils/
│       ├── dashboard/
│       │   ├── components/
│       │   │   ├── DashboardCard/
│       │   │   ├── StatWidget/
│       │   │   └── ActivityFeed/
│       │   └── hooks/
│       └── products/
│           ├── components/
│           │   ├── ProductCard/
│           │   ├── ProductFilters/
│           │   └── ProductList/
│           └── hooks/
```

### Reglas de Organización

1. **Átomos** - Componentes base reutilizables globalmente
   - Button, Input, Badge, Icon, Avatar, Spinner
   - NO deben depender de otros componentes
   - Deben ser altamente configurables con props

2. **Moléculas** - Combinaciones simples de átomos
   - SearchBar, FormField, Card, Toast
   - Pueden usar átomos pero no organismos
   - Reutilizables en múltiples contextos

3. **Organismos** - Componentes complejos y completos
   - Header, Sidebar, DataTable, Modal
   - Pueden usar átomos y moléculas
   - Funcionalidad completa y auto-contenida

4. **Features** - Componentes específicos por dominio
   - Cada feature tiene su propia carpeta
   - Componentes internos NO son reutilizables fuera del feature
   - Incluye hooks, utils y types específicos

### Componentes Reutilizables Comunes

```typescript
// src/components/atoms/Button/Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

// src/components/organisms/DataTable/DataTable.tsx
interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  pagination?: boolean;
  sorting?: boolean;
  filtering?: boolean;
  onRowClick?: (row: T) => void;
}
```

## Mejores Prácticas React

### Componentes
```typescript
// ✅ CORRECTO
interface UserCardProps {
  user: User;
  onEdit?: (id: string) => void;
}

export function UserCard({ user, onEdit }: UserCardProps) {
  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      {onEdit && <Button onClick={() => onEdit(user.id)}>Edit</Button>}
    </div>
  );
}

// ❌ INCORRECTO - Props sin tipar
export function UserCard({ user, onEdit }) {
  // ...
}
```

### Hooks Personalizados
```typescript
// src/features/products/hooks/useProducts.ts
export function useProducts(filters?: ProductFilters) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    fetchProducts(filters);
  }, [filters]);

  return { products, loading, error, refetch: fetchProducts };
}
```

### Estado
- Usar `useState` para estado local del componente
- Usar `useReducer` para lógica de estado compleja
- Usar Context API para estado compartido (evitar prop drilling)
- Usar Zustand/Redux solo si es necesario estado global complejo

### Performance
```typescript
// Memoización de componentes costosos
const ExpensiveComponent = memo(({ data }: Props) => {
  // ...
});

// Callbacks estables
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);

// Valores computados
const filteredData = useMemo(() => {
  return data.filter(item => item.active);
}, [data]);
```

## Mejores Prácticas Astro

### Estructura de Páginas
```astro
---
// src/pages/products/[id].astro
import Layout from '@/layouts/MainLayout.astro';
import ProductDetail from '@/features/products/components/ProductDetail';
import { getProduct } from '@/features/products/api';

const { id } = Astro.params;
const product = await getProduct(id);

if (!product) {
  return Astro.redirect('/404');
}
---

<Layout title={product.name}>
  <ProductDetail client:load product={product} />
</Layout>
```

### Componentes Astro
- Usar componentes `.astro` para contenido estático
- Usar componentes React con `client:*` para interactividad
- Preferir `client:load` solo cuando sea necesario
- Usar `client:visible` para componentes below the fold

### Directivas de Cliente
```astro
<!-- Carga inmediata (interactividad crítica) -->
<Button client:load />

<!-- Carga cuando es visible (lazy loading) -->
<ProductCard client:visible />

<!-- Carga cuando idle (no crítico) -->
<Newsletter client:idle />

<!-- Solo en navegador (no SSR) -->
<Map client:only="react" />
```

### Layouts Reutilizables
```astro
---
// src/layouts/MainLayout.astro
interface Props {
  title: string;
  description?: string;
}

const { title, description } = Astro.props;
---

<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width" />
    <title>{title}</title>
    {description && <meta name="description" content={description} />}
  </head>
  <body>
    <Header />
    <main>
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

## Estilos

### Tailwind CSS
```typescript
// ✅ CORRECTO - Usar clases de Tailwind
<button className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded">
  Click me
</button>

// ✅ MEJOR - Componente con variantes
<Button variant="primary" size="md">Click me</Button>

// ❌ INCORRECTO - Estilos inline
<button style={{ backgroundColor: '#0ea5e9', padding: '8px 16px' }}>
  Click me
</button>
```

### CSS Modules (cuando sea necesario)
```css
/* Button.module.css */
.button {
  padding: var(--spacing-md);
  background: var(--color-primary-500);
  border-radius: var(--radius-md);
}

.button:hover {
  background: var(--color-primary-600);
}
```

## Testing

### Tests de Componentes
```typescript
// Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

## Accesibilidad

### Principios WCAG
- Usar etiquetas semánticas HTML (`<button>`, `<nav>`, `<main>`)
- Proporcionar `aria-label` para iconos y acciones sin texto
- Mantener contraste de color 4.5:1 mínimo
- Asegurar navegación por teclado

```typescript
// ✅ CORRECTO
<button
  aria-label="Close modal"
  onClick={onClose}
>
  <CloseIcon />
</button>

// ❌ INCORRECTO
<div onClick={onClose}>
  <CloseIcon />
</div>
```

## Internacionalización (i18n)

```typescript
// src/i18n/translations.ts
export const translations = {
  es: {
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
    },
  },
  en: {
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
    },
  },
};

// Uso en componentes
const t = useTranslation();
<Button>{t('common.save')}</Button>
```

## Reglas de Código

### Imports
```typescript
// ✅ Orden correcto de imports
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

import { Button } from '@/components/atoms/Button';
import { colors } from '@/design/tokens/colors';
import { formatDate } from '@/utils/date';

import type { User } from '@/types/user';
```

### Naming Conventions
- Componentes: PascalCase (`UserCard`, `ProductList`)
- Hooks: camelCase con prefijo `use` (`useAuth`, `useProducts`)
- Utils: camelCase (`formatDate`, `calculateTotal`)
- Constants: UPPER_SNAKE_CASE (`MAX_ITEMS`, `API_URL`)
- Types/Interfaces: PascalCase (`User`, `ProductFilters`)

### TypeScript
- SIEMPRE tipar props de componentes
- Usar `interface` para props públicas
- Usar `type` para uniones y tipos complejos
- Evitar `any`, usar `unknown` si es necesario
- Exportar tipos desde archivos `.ts` dedicados

## Checklist de Desarrollo

Antes de cada commit verificar:
- [ ] Componentes tipados correctamente
- [ ] Tokens de diseño usados (no colores hardcodeados)
- [ ] Componentes en la carpeta correcta (atoms/molecules/organisms/features)
- [ ] Props documentadas con JSDoc si son complejas
- [ ] Accesibilidad básica implementada
- [ ] Sin warnings en consola
- [ ] Tests escritos para lógica crítica
- [ ] Componentes memoizados si son costosos
- [ ] Directivas Astro correctas (`client:*`)
- [ ] Imports organizados y limpios