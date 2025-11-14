# ⚠️ Notas Importantes - Orium Admin Panel

## 🔶 Redis en el Navegador (Browser Mode)

### Problema
`ioredis` es una librería de **Node.js** que NO puede ejecutarse en el navegador. Intentar usarla causa el error:
```
ReferenceError: process is not defined
```

### Solución Implementada
Hemos creado un **Redis Mock** para el navegador que simula las operaciones de Redis usando `localStorage`:

```typescript
// src/lib/redis-client.browser.ts
class RedisMock {
  // Simula operaciones de Redis en memoria
  // Usa Map() para storage y expiry
}
```

### Funcionalidad
✅ **Funciona en desarrollo**: Rate limiting simulado localmente
✅ **Sintaxis compatible**: Misma API que ioredis
✅ **Persistencia en memoria**: Datos se pierden al recargar

### Limitaciones
⚠️ **Solo memoria**: Los datos no persisten entre recargas de página
⚠️ **No compartido**: Cada pestaña del navegador tiene su propio estado
⚠️ **No distribuido**: No funciona en múltiples clientes

---

## 🚀 Para Producción

### Arquitectura Recomendada

```
┌─────────────────┐
│   React App     │
│   (Browser)     │
└────────┬────────┘
         │ HTTP/HTTPS
         ↓
┌─────────────────┐
│  Backend API    │  ← Rate limiting con Redis REAL
│  (Node.js)      │  ← Supabase Edge Functions
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  Redis Cloud    │  ← Redis real compartido
└─────────────────┘
```

### Implementación Recomendada

1. **Crear Supabase Edge Function** para autenticación:
```typescript
// supabase/functions/auth/index.ts
import { serve } from 'https://deno.land/std/http/server.ts'
import { Redis } from 'https://deno.land/x/redis/mod.ts'

const redis = await Redis.connect({
  hostname: Deno.env.get('REDIS_HOST'),
  port: 6379,
})

serve(async (req) => {
  // Rate limiting en el servidor
  const identifier = req.headers.get('x-forwarded-for')
  const key = `ratelimit:login:${identifier}`
  
  const count = await redis.incr(key)
  if (count > 5) {
    return new Response('Rate limit exceeded', { status: 429 })
  }
  
  await redis.expire(key, 900) // 15 minutos
  
  // Lógica de autenticación...
})
```

2. **Cliente React llama a Edge Function**:
```typescript
// src/services/auth.service.ts
async login(credentials: LoginCredentials) {
  // Llamar a Edge Function en lugar de Supabase directamente
  const response = await fetch('/functions/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
  
  if (response.status === 429) {
    return { error: 'Rate limit exceeded' }
  }
  
  return response.json()
}
```

---

## 📋 Checklist para Producción

### Rate Limiting
- [ ] Crear Supabase Edge Functions para auth
- [ ] Configurar Redis Cloud (upstash.com o redis.com)
- [ ] Migrar lógica de rate limiting al backend
- [ ] Actualizar `auth.service.ts` para llamar Edge Functions
- [ ] Eliminar `redis-client.browser.ts` mock

### Seguridad
- [ ] Mover todas las validaciones críticas al backend
- [ ] No confiar en validaciones del cliente
- [ ] Implementar CORS correctamente
- [ ] Usar HTTPS en producción

### Testing
- [ ] Probar rate limiting con Redis real
- [ ] Tests de carga (100+ requests/segundo)
- [ ] Verificar comportamiento con múltiples clientes

---

## 🛠️ Desarrollo Local

### Opción 1: Usar Mock (Actual)
✅ **Pros**: Fácil setup, no requiere Redis
❌ **Contras**: No refleja producción

### Opción 2: Redis Local con Docker
```bash
# Iniciar Redis con Docker
docker run -d -p 6379:6379 redis:alpine

# Configurar .env
VITE_REDIS_HOST=localhost
VITE_REDIS_PORT=6379
```

### Opción 3: Redis Cloud (Desarrollo)
1. Crear cuenta en [upstash.com](https://upstash.com) (free tier)
2. Crear database Redis
3. Copiar credenciales a `.env`

---

## 📚 Referencias

### Redis Cloud Providers
- **Upstash**: https://upstash.com (Serverless, free tier generoso)
- **Redis Cloud**: https://redis.com/try-free (30MB free)
- **Railway**: https://railway.app (Redis managed)

### Supabase Edge Functions
- Docs: https://supabase.com/docs/guides/functions
- Ejemplos: https://github.com/supabase/supabase/tree/master/examples/edge-functions

### Rate Limiting Patterns
- OWASP: https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html
- Redis Rate Limiting: https://redis.io/topics/rate-limiting

---

## 🐛 Troubleshooting

### Error: "process is not defined"
**Causa**: Intentando usar librería de Node.js en el navegador
**Solución**: Verificar que `redis-client.ts` importe el mock de browser

### Rate limiting no funciona
**Causa**: Mock usa memoria, se resetea al recargar
**Solución**: Para testing persistente, usar Redis real

### Tests fallan con Redis
**Causa**: Mock no es 100% compatible con ioredis
**Solución**: Mockear `redis-client` en tests o usar Redis real

---

**Última actualización**: 9 Noviembre 2025  
**Estado**: ✅ Mock funcional para desarrollo  
**Próximo paso**: Migrar a Edge Functions + Redis Cloud para producción
