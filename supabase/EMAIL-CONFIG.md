# 📧 Configuración de Email - Supabase Auth

## 🎯 Estrategia de Email

### Desarrollo (Gratis)
✅ Usar email de Supabase (ya configurado)
- 3 emails/hora
- Perfecto para testing

### Producción (Recomendado)
✅ Configurar SMTP custom
- SendGrid, Resend, Mailgun, o Amazon SES
- Miles de emails gratis/mes

---

## 🚀 Opción 1: Email de Supabase (Ya Configurado)

### Características
- ✅ **Gratis** en desarrollo
- ✅ **Sin configuración** necesaria
- ✅ **Funciona inmediatamente**
- ⚠️ **Limitado** a 3 emails/hora
- ❌ **No usar en producción**

### Emails que Envía Automáticamente

1. **Confirmación de Email** (al registrarse)
2. **Reset de Password** (al solicitar)
3. **Magic Link** (login sin password)
4. **Cambio de Email** (al actualizar email)

### Templates por Defecto

Los emails usan templates de Supabase con tu branding básico.

---

## 🎨 Personalizar Templates de Email

### Paso 1: Ir a Authentication Settings

1. Ve a tu proyecto en Supabase
2. Click en **"Authentication"** → **"Email Templates"**

### Paso 2: Editar Templates

Puedes personalizar:
- ✅ **Confirm signup** - Email de confirmación
- ✅ **Reset password** - Email de reset
- ✅ **Magic link** - Login sin password
- ✅ **Change email** - Cambio de email

### Ejemplo de Template Personalizado

```html
<!-- Confirm Signup Template -->
<h2>¡Bienvenido a Orium Admin Panel!</h2>

<p>Hola {{ .Email }},</p>

<p>Gracias por registrarte. Por favor confirma tu email haciendo click en el botón:</p>

<a href="{{ .ConfirmationURL }}" 
   style="background-color: #0ea5e9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
  Confirmar Email
</a>

<p>O copia este link en tu navegador:</p>
<p>{{ .ConfirmationURL }}</p>

<p>Este link expira en 24 horas.</p>

<p>Si no creaste esta cuenta, ignora este email.</p>

<hr>
<p style="color: #666; font-size: 12px;">
  Orium Admin Panel - Panel de Administración
</p>
```

### Variables Disponibles

- `{{ .Email }}` - Email del usuario
- `{{ .ConfirmationURL }}` - URL de confirmación
- `{{ .Token }}` - Token de verificación
- `{{ .TokenHash }}` - Hash del token
- `{{ .SiteURL }}` - URL de tu sitio

---

## 📮 Opción 2: SMTP Custom (Producción)

### Proveedores Recomendados

#### 1. **Resend** (Recomendado) ⭐
- ✅ **3,000 emails/mes gratis**
- ✅ **Muy fácil de configurar**
- ✅ **API moderna**
- ✅ **Templates incluidos**

**Configuración:**
```
SMTP Host: smtp.resend.com
SMTP Port: 465 (SSL) o 587 (TLS)
SMTP User: resend
SMTP Password: [Tu API Key]
```

#### 2. **SendGrid**
- ✅ **100 emails/día gratis**
- ✅ **Muy confiable**
- ✅ **Analytics incluido**

**Configuración:**
```
SMTP Host: smtp.sendgrid.net
SMTP Port: 587
SMTP User: apikey
SMTP Password: [Tu API Key]
```

#### 3. **Mailgun**
- ✅ **5,000 emails/mes gratis** (3 meses)
- ✅ **Buena deliverability**

**Configuración:**
```
SMTP Host: smtp.mailgun.org
SMTP Port: 587
SMTP User: postmaster@tu-dominio.mailgun.org
SMTP Password: [Tu Password]
```

#### 4. **Amazon SES**
- ✅ **62,000 emails/mes gratis** (primer año)
- ✅ **Más barato a largo plazo**
- ❌ **Más complejo de configurar**

**Configuración:**
```
SMTP Host: email-smtp.us-east-1.amazonaws.com
SMTP Port: 587
SMTP User: [Tu SMTP Username]
SMTP Password: [Tu SMTP Password]
```

---

## ⚙️ Configurar SMTP en Supabase

### Paso 1: Obtener Credenciales SMTP

Ejemplo con **Resend**:

1. Ve a https://resend.com
2. Crea una cuenta (gratis)
3. Ve a **"API Keys"**
4. Crea una nueva API Key
5. Copia la key (empieza con `re_`)

### Paso 2: Configurar en Supabase

1. Ve a tu proyecto en Supabase
2. Click en **"Project Settings"** → **"Authentication"**
3. Scroll hasta **"SMTP Settings"**
4. Habilita **"Enable Custom SMTP"**
5. Ingresa los datos:

```
SMTP Host: smtp.resend.com
SMTP Port: 465
SMTP User: resend
SMTP Password: re_tu_api_key_aqui
Sender Email: noreply@tu-dominio.com
Sender Name: Orium Admin Panel
```

6. Click en **"Save"**

### Paso 3: Verificar Dominio (Opcional pero Recomendado)

Para mejor deliverability:

1. En Resend, ve a **"Domains"**
2. Agrega tu dominio
3. Configura registros DNS (SPF, DKIM, DMARC)
4. Verifica el dominio

---

## 🧪 Probar Configuración

### Desde Supabase Dashboard

1. Ve a **"Authentication"** → **"Users"**
2. Click en **"Invite user"**
3. Ingresa un email de prueba
4. Verifica que llegue el email

### Desde tu App

```typescript
// Registrar usuario de prueba
const { data, error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'Test123!@#',
  options: {
    data: {
      full_name: 'Test User',
    },
  },
});

// Debe enviar email de confirmación
console.log('Email enviado:', !error);
```

---

## 📋 Checklist de Configuración

### Desarrollo
- [x] Email de Supabase habilitado (por defecto)
- [ ] Templates personalizados (opcional)
- [ ] Probar registro y confirmación

### Producción
- [ ] Crear cuenta en proveedor SMTP (Resend recomendado)
- [ ] Obtener credenciales SMTP
- [ ] Configurar SMTP en Supabase
- [ ] Verificar dominio (opcional)
- [ ] Personalizar templates
- [ ] Probar todos los flujos:
  - [ ] Registro + confirmación
  - [ ] Reset de password
  - [ ] Cambio de email
  - [ ] Magic link (opcional)

---

## 🔄 Flujos de Email Automáticos

### 1. Registro de Usuario

```typescript
// Usuario se registra
await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password',
});

// ↓ Supabase envía email automáticamente
// ↓ Usuario recibe email con link de confirmación
// ↓ Usuario hace click en el link
// ↓ Supabase verifica el email
// ↓ Usuario puede iniciar sesión
```

### 2. Reset de Password

```typescript
// Usuario solicita reset
await supabase.auth.resetPasswordForEmail('user@example.com', {
  redirectTo: 'https://tu-app.com/reset-password',
});

// ↓ Supabase envía email con link
// ↓ Usuario hace click
// ↓ Redirige a tu app con token
// ↓ Usuario ingresa nueva password
await supabase.auth.updateUser({
  password: 'new_password',
});
```

### 3. Cambio de Email

```typescript
// Usuario cambia email
await supabase.auth.updateUser({
  email: 'new-email@example.com',
});

// ↓ Supabase envía email de confirmación al nuevo email
// ↓ Usuario confirma
// ↓ Email actualizado
```

---

## 🎨 Personalización Avanzada

### Agregar Logo y Branding

```html
<!-- En el template de email -->
<div style="text-align: center; padding: 20px;">
  <img src="https://tu-dominio.com/logo.png" 
       alt="Orium Logo" 
       style="width: 150px;">
</div>
```

### Estilos Personalizados

```html
<style>
  body {
    font-family: 'Inter', -apple-system, sans-serif;
    background-color: #f8fafc;
    padding: 20px;
  }
  .container {
    max-width: 600px;
    margin: 0 auto;
    background: white;
    border-radius: 12px;
    padding: 40px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  }
  .button {
    background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
    color: white;
    padding: 14px 28px;
    text-decoration: none;
    border-radius: 8px;
    display: inline-block;
    font-weight: 600;
  }
</style>
```

---

## 🐛 Troubleshooting

### Email no llega

**Posibles causas:**
1. ✅ Verificar carpeta de spam
2. ✅ Verificar que el email esté bien escrito
3. ✅ Verificar límite de 3 emails/hora (Supabase)
4. ✅ Verificar configuración SMTP
5. ✅ Verificar logs en Supabase Dashboard

### Email llega a spam

**Soluciones:**
1. ✅ Verificar dominio (SPF, DKIM, DMARC)
2. ✅ Usar dominio custom en lugar de @supabase.co
3. ✅ Usar proveedor SMTP reputado (Resend, SendGrid)
4. ✅ Evitar palabras spam en subject/body

### Error: "Email rate limit exceeded"

**Causa:** Más de 3 emails/hora con email de Supabase

**Solución:** Configurar SMTP custom

---

## 💰 Comparación de Costos

| Proveedor | Gratis/Mes | Costo Adicional | Recomendado Para |
|-----------|------------|-----------------|------------------|
| **Supabase** | 3/hora | N/A | Desarrollo |
| **Resend** | 3,000 | $20/10k | Startups ⭐ |
| **SendGrid** | 100/día | $15/40k | Empresas |
| **Mailgun** | 5,000 | $35/50k | Empresas |
| **Amazon SES** | 62,000 | $0.10/1k | Alto volumen |

---

## 🎯 Recomendación Final

### Para Desarrollo
✅ Usar email de Supabase (ya configurado)

### Para Producción
✅ Usar **Resend** (3,000 emails/mes gratis)
- Fácil de configurar
- Excelente deliverability
- API moderna
- Templates incluidos

### Configuración Mínima
```
1. Crear cuenta en Resend (5 minutos)
2. Obtener API Key
3. Configurar en Supabase (2 minutos)
4. Personalizar templates (10 minutos)
5. ✅ Listo para producción
```

---

**Última actualización**: 9 de Noviembre, 2025  
**Próximo paso**: ¿Configuramos Resend ahora o usamos el email de Supabase para desarrollo?
