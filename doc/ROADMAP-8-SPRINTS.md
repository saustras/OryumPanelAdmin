# 🗓️ ROADMAP CONSOLIDADO - 8 SPRINTS (16 SEMANAS)

## Timeline
- **Duración Total**: 16 semanas (4 meses)
- **Sprint Duration**: 2 semanas cada uno
- **Metodología**: Desarrollo ágil optimizado para IA
- **Goal**: MVP enterprise-grade completamente funcional

---

## 📦 SPRINT 1: Fundación + Auth + Layout (Semanas 1-2)

### Objetivos Principales
1. Setup completo del proyecto
2. Sistema de diseño implementado
3. Componentes atómicos base
4. Sistema de autenticación completo
5. Layout principal (Sidebar + Header)
6. Infraestructura empresarial

### Entregables

#### Setup & Infraestructura
- [x] Proyecto Vite + React + TypeScript inicializado
- [x] Tailwind CSS configurado
- [x] Tokens de diseño (colors, spacing, typography)
- [x] Supabase configurado (DB + Auth + Storage)
- [x] Redis configurado (local + cloud)
- [x] Sentry inicializado
- [x] Prometheus metrics endpoint
- [x] GitHub Actions CI/CD pipeline
- [x] ESLint + Prettier configurado

#### Componentes Atómicos
- [x] Button (variantes: primary, secondary, outline, ghost, danger)
- [x] Input (text, email, password, number)
- [x] Badge (status colors)
- [x] Icon (Lucide React wrapper)
- [x] Spinner (loading indicator)
- [x] Avatar (con fallback a iniciales)
- [x] Switch (toggle)
- [x] Tooltip

#### Componentes Moleculares
- [x] FormField (Input + Label + Error)
- [x] Toast (success, error, warning, info)
- [x] SearchBar (con debounce)
- [x] UserMenu (dropdown con opciones)

#### Componentes Organismo
- [x] Sidebar (navegación expandible/colapsable)
- [x] Header (con búsqueda y perfil)
- [x] AuthForm (base para login/register)

#### Layouts
- [x] DashboardLayout (Sidebar + Header + Content)
- [x] AuthLayout (centrado con fondo)

#### Autenticación
- [x] Auth Store (Zustand)
- [x] authService (Supabase integration)
- [x] LoginForm con validaciones (Zod)
- [x] RegisterForm con confirmación de email
- [x] ForgotPassword flow
- [x] Protected routes con RBAC
- [x] Rate limiting (5 intentos/15min)
- [x] Input sanitization (DOMPurify)

#### Features Empresariales
- [x] RBAC: Roles (admin, manager, operator)
- [x] Rate Limiting: Redis-based
- [x] Sentry: Error tracking en auth
- [x] Prometheus: Métricas de auth

### Tareas Técnicas
1. Crear esquema de base de datos en Supabase
2. Configurar RLS policies
3. Implementar RBAC system
4. Setup Redis client
5. Crear Prometheus metrics
6. Implementar rate limiter
7. Configurar CI/CD pipeline

### Criterios de Aceptación
- [ ] Proyecto compila sin errores ni warnings
- [ ] Usuario puede registrarse y recibir email de confirmación
- [ ] Usuario puede iniciar sesión con credenciales válidas
- [ ] Rate limiting bloquea después de 5 intentos fallidos
- [ ] RBAC funciona y rutas verifican permisos correctamente
- [ ] Sesión persiste en localStorage y se restaura al recargar
- [ ] Sidebar se expande/colapsa con animación fluida
- [ ] Redis conecta correctamente (local y cloud)
- [ ] Sentry captura errores y los envía al dashboard
- [ ] Prometheus metrics endpoint responde en /metrics
- [ ] Tests unitarios pasan (Button, Input, authService)

---

## 📊 SPRINT 2: Dashboard + AI Management + Componentes Globales (Semanas 3-4)

### Objetivos Principales
1. Dashboard con métricas en tiempo real
2. Sistema de cache con Redis
3. Gestión completa de IAs (CRUD)
4. **⭐ DataTable global reutilizable**
5. **⭐ GlobalModal y GlobalFilters**
6. Integración Grafana

### Entregables Clave

#### Dashboard
- [x] DashboardPage con grid responsive
- [x] MetricsCard con animaciones de entrada
- [x] RevenueChart (recharts)
- [x] ActivityFeed con timeline
- [x] QuickActions panel
- [x] dashboardStore + hooks

#### Cache & Monitoring
- [x] **CacheService con Redis** (cache-aside pattern)
- [x] **Prometheus metrics tracking automático**
- [x] **Grafana dashboard configurado**
- [x] Cache warming en startup
- [x] Cache invalidation automática

#### Componentes Globales ⭐
- [x] **DataTable**: Tabla reutilizable para TODO
  - Búsqueda en tiempo real
  - Filtros dinámicos
  - Ordenamiento por columnas
  - Paginación (client/server)
  - Acciones por fila
  - Selección múltiple
  - Export CSV/PDF
  - Loading skeletons
- [x] **GlobalModal**: Modal unificado para TODO
  - Tamaños: sm, md, lg, xl, full
  - Animaciones suaves
  - Keyboard navigation (ESC)
  - Footer personalizable
- [x] **GlobalFilters**: Sistema de filtros unificado
  - Select, multiselect, date, daterange, number
  - Badge con contador de filtros activos
  - Persistencia en URL params

#### AI Management
- [x] AIList usando DataTable
- [x] AIEditor usando GlobalModal
- [x] AICard con quick actions
- [x] InventorySelector dropdown
- [x] AI store (Zustand) + aiService
- [x] CRUD completo de IAs con cache

### Ejemplo de Uso de Componentes Globales

```typescript
// DataTable - UNA SOLA tabla para TODAS las vistas
<DataTable
  data={ais}
  columns={[
    { key: 'name', header: 'Nombre', sortable: true },
    { key: 'status', header: 'Estado', cell: (row) => <StatusBadge status={row.status} /> },
    { key: 'whatsappConnected', header: 'WhatsApp', cell: (row) => <ConnectedBadge /> },
  ]}
  searchable
  filterable
  filters={[
    { key: 'status', type: 'select', options: ['active', 'inactive'] },
    { key: 'created', type: 'daterange' },
  ]}
  onRowClick={(ai) => navigate(`/ai/${ai.id}`)}
  actions={(ai) => (
    <>
      <Button size="sm" onClick={() => handleEdit(ai)}>Editar</Button>
      <Button size="sm" variant="danger" onClick={() => handleDelete(ai)}>Eliminar</Button>
    </>
  )}
/>

// GlobalModal - UN SOLO modal para TODO
<GlobalModal
  isOpen={isEditing}
  onClose={() => setIsEditing(false)}
  title={`Editar IA: ${ai.name}`}
  size="lg"
>
  <AIEditorForm ai={ai} onSave={handleSave} />
</GlobalModal>
```

### Cache Strategy
```typescript
// Dashboard metrics: 5 min TTL
await cacheService.cacheQuery('dashboard:metrics', fetchMetrics, 300);

// AI list: 30 min TTL
await cacheService.cacheQuery(`ai:list:${userId}`, fetchAIs, 1800);

// Products: 1 hour TTL
await cacheService.cacheQuery(`products:${inventoryId}`, fetchProducts, 3600);
```

### Métricas a Trackear
- Cache hit rate (objetivo: >80%)
- Request duration (p50, p95, p99)
- Error rate (objetivo: <0.1%)
- Active users en tiempo real
- AI assistants active
- Purchases total (hoy, semana, mes)
- Appointments scheduled

### Criterios de Aceptación
- [ ] Dashboard carga datos reales con cache
- [ ] Cache reduce tiempo de carga en 80%+
- [ ] Grafana dashboard muestra métricas en tiempo real
- [ ] DataTable funciona perfectamente con datos de IAs
- [ ] Usuario puede crear/editar/eliminar IAs sin problemas
- [ ] GlobalModal se abre/cierra con animaciones fluidas
- [ ] GlobalFilters aplica filtros correctamente y persiste en URL
- [ ] Cache hit rate > 70% después de 5 minutos de uso
- [ ] Métricas de Prometheus se actualizan correctamente
- [ ] Sentry captura errores de dashboard y AI management

---

## 🔗 SPRINT 3: WhatsApp + Inventarios Parte 1 (Semanas 5-6)

### Objetivos Principales
1. Integración completa con servidor WhatsApp
2. Circuit Breaker pattern para resiliencia
3. Gestión de inventarios múltiples
4. Sistema de categorías con drag & drop
5. Listado y búsqueda de productos

### Entregables

#### WhatsApp Integration
- [x] QRConnector component (genera y muestra QR)
- [x] ConnectionStatus indicator en tiempo real (WebSocket)
- [x] WhatsAppSettings panel
- [x] **Circuit Breaker para WhatsApp service**
- [x] **Retry logic con exponential backoff**
- [x] whatsappService + whatsappStore
- [x] Metrics: whatsapp_connections_active

#### Circuit Breaker Implementation
```typescript
const whatsappBreaker = new CircuitBreaker({
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 60000, // 1 minuto
});

export async function sendWhatsAppMessage(phone: string, message: string) {
  return whatsappBreaker.execute(() =>
    whatsappClient.sendMessage(phone, message)
  );
}
```

#### Inventarios
- [x] InventoryList con switch entre inventarios
- [x] CategoryManager con drag & drop (dnd-kit)
- [x] ProductCard con imágenes optimizadas
- [x] ProductList usando **DataTable global**
- [x] ProductFilters usando **GlobalFilters**
- [x] BulkImport CSV con validación
- [x] inventoryStore + categoryStore
- [x] **Cache de productos (1 hora TTL)**
- [x] **Image optimization automática**

### Funcionalidades WhatsApp
- Generar código QR para conexión
- Escanear QR desde móvil
- Ver status de conexión en tiempo real
- Desconectar WhatsApp
- Configurar mensajes automáticos
- Ver últimas conversaciones
- Alertas cuando conexión se pierde

### Funcionalidades Inventarios
- Crear/editar/eliminar inventarios
- Switch rápido entre inventarios
- Crear/editar/reordenar categorías (drag & drop)
- Búsqueda instantánea de productos
- Filtros: categoría, precio, stock, disponibilidad
- Importar productos desde CSV
- Paginación automática

### Criterios de Aceptación
- [ ] QR se genera y se muestra correctamente
- [ ] Status de WhatsApp se actualiza en tiempo real
- [ ] Circuit breaker abre después de 5 fallos consecutivos
- [ ] Retry logic intenta 3 veces con backoff exponencial
- [ ] Usuario puede conectar/desconectar WhatsApp
- [ ] Categorías se reordenan con drag & drop
- [ ] Búsqueda de productos es instantánea (<100ms)
- [ ] Filtros funcionan en combinación
- [ ] CSV se valida antes de importar (errores claros)
- [ ] Cache de productos funciona correctamente
- [ ] Imágenes se optimizan automáticamente (WebP)

---

## 📦 SPRINT 4: Inventarios Parte 2 + Productos Avanzados (Semanas 7-8)

### Objetivos Principales
1. Editor completo de productos
2. Gestión avanzada de imágenes
3. Control de stock con alertas
4. Virtual scrolling para listas largas
5. Performance optimization

### Entregables

#### Editor de Productos
- [x] ProductEditor modal completo (usando GlobalModal)
- [x] ImageUploader con preview y drag & drop
- [x] StockManager con alertas de bajo inventario
- [x] PriceCalculator con descuentos
- [x] ProductVariants system (talla, color, etc.)
- [x] Optimistic updates (UX inmediato)
- [x] Validación completa con Zod

#### Performance
- [x] **Virtual scrolling** para listas >100 items
- [x] **Lazy loading** de imágenes
- [x] **Code splitting** por ruta
- [x] **Image optimization** automática (WebP, múltiples tamaños)
- [x] Bundle optimization (<200KB gzipped)

### Funcionalidades
- Crear/editar producto con todos los campos
- Subir múltiples imágenes (drag & drop)
- Reordenar imágenes
- Crop y resize de imágenes
- Gestión de stock con alertas (<10 unidades)
- Configurar precios, descuentos, comparaciones
- Crear variantes con SKU únicos
- Historial de cambios de precio
- Duplicar productos

### Criterios de Aceptación
- [ ] Imágenes se suben a Supabase Storage correctamente
- [ ] Preview de imágenes funciona antes de subir
- [ ] Stock se actualiza en tiempo real en todas las vistas
- [ ] Alertas de stock bajo se muestran prominentemente
- [ ] Variantes se gestionan sin errores
- [ ] Validaciones completas previenen datos inválidos
- [ ] Virtual scrolling funciona suavemente con 1000+ items
- [ ] Imágenes lazy load al hacer scroll
- [ ] Lighthouse score > 85
- [ ] Bundle size < 200KB gzipped

---

## 📅 SPRINT 5: Sistema de Citas Completo (Semanas 9-10)

### Objetivos Principales
1. Vista de calendario (mes/semana/día)
2. Creación y gestión de citas
3. Integración con Google Calendar
4. Recordatorios automáticos
5. Estadísticas de asistencia

### Entregables

#### Calendario
- [x] CalendarView (react-big-calendar)
- [x] Vistas: mes, semana, día, agenda
- [x] TimeSlotSelector con slots disponibles
- [x] AppointmentForm con validaciones
- [x] appointmentsStore + hooks
- [x] Google Calendar API integration

#### Gestión Avanzada
- [x] AppointmentDetails modal
- [x] RescheduleForm (usando GlobalModal)
- [x] CancellationFlow con razones
- [x] AppointmentStats dashboard
- [x] ReminderSettings (WhatsApp + Email)
- [x] No-show tracking

### Funcionalidades
- Ver todas las citas en calendario
- Cambiar entre vistas (mes/semana/día)
- Crear nueva cita con validación de conflictos
- Seleccionar slots disponibles automáticamente
- Asignar cliente y IA
- Sincronizar con Google Calendar (bidireccional)
- Reprogramar citas arrastrando en calendario
- Cancelar con razón obligatoria
- Marcar como completada o no-show
- Enviar recordatorios automáticos (24h, 1h antes)
- Ver estadísticas: tasa de asistencia, cancelaciones, ingresos

### Criterios de Aceptación
- [ ] Calendario muestra todas las citas correctamente
- [ ] Usuario puede cambiar de vista sin problemas
- [ ] Conflictos de horario se detectan y previenen
- [ ] Google Calendar se sincroniza bidireccional
- [ ] Reprogramación actualiza calendario y Google
- [ ] Cancelaciones liberan el horario automáticamente
- [ ] Recordatorios se envían automáticamente
- [ ] Estadísticas son precisas y en tiempo real
- [ ] Búsqueda de citas por cliente funciona
- [ ] Historial de cambios se registra

---

## 💰 SPRINT 6: Sistema de Compras + Analytics (Semanas 11-12)

### Objetivos Principales
1. Historial completo de compras
2. Filtros y búsqueda avanzada
3. Exportación de reportes (CSV/PDF)
4. Analytics y gráficos
5. Dashboard de ventas

### Entregables

#### Compras
- [x] PurchaseHistory usando **DataTable global**
- [x] PurchaseDetails drawer
- [x] PurchaseFilters usando **GlobalFilters**
- [x] StatusBadge component
- [x] ExportButton (CSV/PDF)
- [x] purchasesStore + hooks

#### Analytics
- [x] RevenueAnalytics dashboard
- [x] TopProductsChart
- [x] SalesbyAIChart
- [x] ConversionFunnel
- [x] RealtimeMetrics

### Funcionalidades
- Ver historial completo de compras (paginado)
- Filtrar por: fecha, estado, IA, cliente, monto
- Ver detalles completos de cada compra
- Ver productos comprados con imágenes
- Cambiar estado de compra (pending → completed)
- Exportar a CSV/PDF con filtros aplicados
- Gráficos interactivos de ventas
- Top 10 productos más vendidos
- Ventas por IA
- Análisis de conversión
- Métricas en tiempo real

### Criterios de Aceptación
- [ ] Historial se pagina correctamente (50 items/página)
- [ ] Filtros funcionan en combinación sin conflictos
- [ ] Detalles muestran toda la información relevante
- [ ] Exportación genera archivos correctos y completos
- [ ] Gráficos son interactivos y responsivos
- [ ] Performance es buena con +10,000 compras
- [ ] Analytics se actualizan en tiempo real
- [ ] Cache de compras funciona correctamente

---

## ⚙️ SPRINT 7: Configuraciones + Perfil + RBAC Completo (Semanas 13-14)

### Objetivos Principales
1. Página de configuraciones completa
2. Gestión de perfil de usuario
3. Seguridad y privacidad
4. RBAC avanzado con audit log
5. API Keys management

### Entregables

#### Configuraciones
- [x] SettingsPage con tabs
- [x] ProfileSettings form
- [x] SecuritySettings (cambio de password, 2FA)
- [x] NotificationSettings (email, WhatsApp, push)
- [x] BillingSettings
- [x] APIKeysManager
- [x] AuditLog viewer
- [x] PreferencesSettings

### Funcionalidades
- Editar perfil (nombre, avatar, email, teléfono)
- Cambiar contraseña con validación fuerte
- Habilitar/deshabilitar 2FA
- Configurar notificaciones por canal
- Ver historial de facturación
- Generar/revocar API keys
- Ver audit log completo (todas las acciones)
- Configurar preferencias (idioma, zona horaria)
- Exportar datos personales (GDPR compliance)
- Eliminar cuenta

### Criterios de Aceptación
- [ ] Cambios de perfil se guardan correctamente
- [ ] Cambio de password funciona con validación
- [ ] 2FA se puede habilitar y funciona correctamente
- [ ] Notificaciones se pueden personalizar por tipo
- [ ] API keys se generan de forma segura
- [ ] API keys se pueden revocar inmediatamente
- [ ] Audit log muestra todas las acciones del usuario
- [ ] Exportación de datos cumple con GDPR
- [ ] Eliminación de cuenta borra todos los datos

---

## 🚀 SPRINT 8: Testing, Performance & Producción (Semanas 15-16)

### Objetivos Principales
1. Testing completo (unitario + integración + E2E)
2. Optimización de performance
3. Security audit completo
4. Documentación final
5. Deploy a producción

### Entregables

#### Testing
- [x] Tests unitarios de componentes atómicos (>80% coverage)
- [x] Tests de stores Zustand (>90% coverage)
- [x] Tests de servicios (>85% coverage)
- [x] Tests E2E con Playwright (flujos críticos)
- [x] Storybook completo con todos los componentes

#### Performance & Security
- [x] **Snyk scan sin vulnerabilidades críticas**
- [x] **Lighthouse score > 90 en todas las páginas**
- [x] **Bundle optimizado < 200KB gzipped**
- [x] **Cache hit rate > 80%**
- [x] **All dependencies actualizadas**
- [x] **Security headers configurados**

#### Producción
- [x] Deploy a Vercel/Netlify
- [x] Supabase production database
- [x] Redis Cloud production
- [x] CDN configurado
- [x] SSL y dominio personalizado
- [x] Monitoring completo activo
- [x] Alertas configuradas
- [x] Backups automáticos
- [x] Disaster recovery plan

### Tests E2E Críticos
1. **Login flow completo**
   - Registro → Confirmación email → Login
2. **Gestión de IAs**
   - Crear IA → Asignar inventario → Conectar WhatsApp
3. **Gestión de productos**
   - Crear inventario → Agregar categoría → Crear producto → Upload imagen
4. **Citas**
   - Ver calendario → Crear cita → Sync Google Calendar → Reprogramar
5. **Compras**
   - Ver historial → Filtrar → Ver detalles → Exportar PDF

### Métricas de Éxito

#### Performance
- [ ] Lighthouse Score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s
- [ ] Bundle Size < 200KB gzipped

#### Quality
- [ ] Test Coverage > 80%
- [ ] Zero vulnerabilidades críticas (Snyk)
- [ ] Zero errors en Sentry (últimos 7 días)
- [ ] Cache hit rate > 80%

#### Business
- [ ] Time to First Value < 5 minutos
- [ ] Uptime > 99.9%
- [ ] API Response Time (p95) < 500ms

### Documentación Final
- [ ] README.md completo
- [ ] CONTRIBUTING.md
- [ ] API documentation
- [ ] Deployment guide
- [ ] Troubleshooting guide
- [ ] Runbook para operaciones

### Criterios de Aceptación
- [ ] Todos los tests pasan en CI/CD
- [ ] E2E tests cubren todos los flujos críticos
- [ ] Lighthouse score > 90 en todas las páginas
- [ ] Snyk scan aprobado (0 vulnerabilidades críticas)
- [ ] Aplicación deployed y accesible en producción
- [ ] Monitoring activo y alertas funcionando
- [ ] Documentación completa y actualizada
- [ ] Equipo puede operar la aplicación sin problemas

---

## 📈 RESUMEN DE PROGRESO

### Fase 1: Fundación (Sprints 1-2)
- Setup completo
- Auth y Layout
- Dashboard y componentes globales
- Cache y monitoring básico

### Fase 2: Features Core (Sprints 3-4)
- WhatsApp integration
- Inventarios completos
- Productos avanzados
- Performance optimization

### Fase 3: Features Avanzadas (Sprints 5-6)
- Sistema de citas completo
- Sistema de compras
- Analytics y reportes

### Fase 4: Polish & Producción (Sprints 7-8)
- Configuraciones completas
- Testing exhaustivo
- Security audit
- Deploy a producción

---

**Versión**: 1.0.0  
**Última Actualización**: Noviembre 2025  
**Próxima Revisión**: Post-Sprint 4 (punto de control)
