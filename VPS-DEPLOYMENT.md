# 🚀 Deployment en VPS - Orium Admin Panel

## 🎯 Arquitectura VPS Self-Hosted

Con VPS propio tienes **control total** y **costos fijos** sin límites de:
- ✅ Emails ilimitados
- ✅ Requests ilimitados
- ✅ Storage ilimitado (según tu plan)
- ✅ Usuarios ilimitados
- ✅ Sin vendor lock-in

---

## 🏗️ Stack Recomendado para VPS

### Opción 1: Stack Completo (Recomendado) ⭐

```
┌─────────────────────────────────────────┐
│         Nginx (Reverse Proxy)           │
│         + SSL (Let's Encrypt)           │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│      React App (Vite Build)             │
│      Servido por Nginx                  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│    Backend API (Node.js + Express)      │
│    Puerto 3000                          │
└─────────────────────────────────────────┘
                    ↓
┌──────────────┬──────────────┬───────────┐
│  PostgreSQL  │    Redis     │   SMTP    │
│  Puerto 5432 │  Puerto 6379 │  Postfix  │
└──────────────┴──────────────┴───────────┘
```

### Opción 2: Stack con Supabase Self-Hosted

```
┌─────────────────────────────────────────┐
│              Nginx + SSL                │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│           React App (Vite)              │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│      Supabase Self-Hosted (Docker)      │
│   - PostgreSQL                          │
│   - PostgREST API                       │
│   - GoTrue Auth                         │
│   - Realtime                            │
│   - Storage                             │
└─────────────────────────────────────────┘
                    ↓
┌──────────────┬──────────────────────────┐
│    Redis     │   Postfix (Email)        │
└──────────────┴──────────────────────────┘
```

---

## 💰 Comparación de Opciones

| Característica | Supabase Cloud | Supabase Self-Hosted | Backend Custom |
|----------------|----------------|----------------------|----------------|
| **Costo** | $25/mes | $0 (solo VPS) | $0 (solo VPS) |
| **Setup** | 5 min | 30 min | 2-4 horas |
| **Mantenimiento** | Cero | Bajo | Medio |
| **Control** | Limitado | Total | Total |
| **Escalabilidad** | Automática | Manual | Manual |
| **Emails** | Limitados | Ilimitados | Ilimitados |
| **Realtime** | ✅ | ✅ | ❌ (implementar) |
| **Auth** | ✅ | ✅ | ❌ (implementar) |

---

## 🎯 Recomendación para VPS

### Para Empezar Rápido (Recomendado) ⭐

**Usar Supabase Self-Hosted con Docker**

**Ventajas:**
- ✅ Setup en 30 minutos
- ✅ Auth completo incluido
- ✅ Realtime incluido
- ✅ API REST automática
- ✅ Dashboard admin incluido
- ✅ Backups automáticos
- ✅ Todo en tu VPS

**Desventajas:**
- ⚠️ Requiere 4GB RAM mínimo
- ⚠️ Más servicios = más recursos

### Para Control Total

**Backend Custom con Node.js + Express**

**Ventajas:**
- ✅ Control absoluto
- ✅ Menos recursos
- ✅ Más flexible
- ✅ Aprenderás más

**Desventajas:**
- ❌ Más tiempo de desarrollo
- ❌ Implementar auth manualmente
- ❌ Implementar realtime manualmente
- ❌ Más mantenimiento

---

## 🚀 Setup: Supabase Self-Hosted en VPS

### Requisitos del VPS

**Mínimo:**
- 4GB RAM
- 2 CPU cores
- 40GB SSD
- Ubuntu 22.04 LTS

**Recomendado:**
- 8GB RAM
- 4 CPU cores
- 80GB SSD
- Ubuntu 22.04 LTS

**Proveedores sugeridos:**
- DigitalOcean ($24/mes - 4GB)
- Hetzner ($10/mes - 4GB) ⭐ Mejor precio
- Linode ($24/mes - 4GB)
- Vultr ($24/mes - 4GB)

### Paso 1: Preparar VPS

```bash
# Conectar por SSH
ssh root@tu-vps-ip

# Actualizar sistema
apt update && apt upgrade -y

# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Instalar Docker Compose
apt install docker-compose -y

# Verificar instalación
docker --version
docker-compose --version
```

### Paso 2: Instalar Supabase

```bash
# Clonar repositorio de Supabase
git clone --depth 1 https://github.com/supabase/supabase
cd supabase/docker

# Copiar archivo de configuración
cp .env.example .env

# Editar configuración
nano .env
```

### Paso 3: Configurar Variables de Entorno

```bash
# .env - Configuración importante

# Dominio público
API_EXTERNAL_URL=https://api.tu-dominio.com
SUPABASE_PUBLIC_URL=https://tu-dominio.com

# Secrets (generar con: openssl rand -base64 32)
POSTGRES_PASSWORD=tu_password_super_seguro
JWT_SECRET=tu_jwt_secret_aqui
ANON_KEY=tu_anon_key_aqui
SERVICE_ROLE_KEY=tu_service_role_key_aqui

# SMTP para emails
SMTP_ADMIN_EMAIL=admin@tu-dominio.com
SMTP_HOST=smtp.tu-dominio.com
SMTP_PORT=587
SMTP_USER=noreply@tu-dominio.com
SMTP_PASS=tu_smtp_password
SMTP_SENDER_NAME=Orium Admin Panel

# Dashboard
DASHBOARD_USERNAME=admin
DASHBOARD_PASSWORD=tu_password_admin
```

### Paso 4: Iniciar Supabase

```bash
# Iniciar todos los servicios
docker-compose up -d

# Verificar que todo esté corriendo
docker-compose ps

# Ver logs
docker-compose logs -f
```

### Paso 5: Configurar Nginx

```bash
# Instalar Nginx
apt install nginx -y

# Crear configuración
nano /etc/nginx/sites-available/orium
```

```nginx
# /etc/nginx/sites-available/orium

# API de Supabase
server {
    listen 80;
    server_name api.tu-dominio.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Frontend React
server {
    listen 80;
    server_name tu-dominio.com www.tu-dominio.com;

    root /var/www/orium/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Caché para assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# Dashboard de Supabase (opcional)
server {
    listen 80;
    server_name dashboard.tu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
# Habilitar sitio
ln -s /etc/nginx/sites-available/orium /etc/nginx/sites-enabled/

# Verificar configuración
nginx -t

# Reiniciar Nginx
systemctl restart nginx
```

### Paso 6: Configurar SSL (Let's Encrypt)

```bash
# Instalar Certbot
apt install certbot python3-certbot-nginx -y

# Obtener certificados SSL
certbot --nginx -d tu-dominio.com -d www.tu-dominio.com
certbot --nginx -d api.tu-dominio.com
certbot --nginx -d dashboard.tu-dominio.com

# Renovación automática (ya configurado)
systemctl status certbot.timer
```

---

## 📧 Configurar Email Server (Postfix)

### Opción 1: Postfix Local (Más Control)

```bash
# Instalar Postfix
apt install postfix mailutils -y

# Configurar durante instalación:
# - Internet Site
# - System mail name: tu-dominio.com

# Configurar SPF, DKIM, DMARC en DNS
# (Ver guía completa en POSTFIX-SETUP.md)
```

### Opción 2: Relay SMTP (Más Fácil)

```bash
# Usar Gmail, SendGrid, o Mailgun como relay
# Configurar en Supabase .env:

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu_app_password
```

---

## 🗄️ Configurar Base de Datos

### Ejecutar Schema

```bash
# Conectar a PostgreSQL
docker exec -it supabase-db psql -U postgres

# O desde tu máquina local
psql -h tu-vps-ip -U postgres -d postgres

# Ejecutar schema
\i /path/to/schema.sql

# O copiar y pegar el contenido de schema.sql
```

---

## 🚀 Deploy del Frontend

### Paso 1: Build Local

```bash
# En tu máquina local
cd panel-de-administrador-orium

# Actualizar .env con URLs del VPS
VITE_SUPABASE_URL=https://api.tu-dominio.com
VITE_SUPABASE_ANON_KEY=tu_anon_key

# Build
pnpm build

# Resultado en: dist/
```

### Paso 2: Subir al VPS

```bash
# Crear directorio en VPS
ssh root@tu-vps-ip
mkdir -p /var/www/orium

# Desde tu máquina local, subir archivos
scp -r dist/* root@tu-vps-ip:/var/www/orium/

# O usar rsync (mejor)
rsync -avz --delete dist/ root@tu-vps-ip:/var/www/orium/
```

### Paso 3: Configurar Permisos

```bash
# En el VPS
chown -R www-data:www-data /var/www/orium
chmod -R 755 /var/www/orium
```

---

## 🔄 CI/CD Automático (Opcional)

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to VPS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install pnpm
        run: npm install -g pnpm
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Build
        run: pnpm build
        env:
          VITE_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
      
      - name: Deploy to VPS
        uses: appleboy/scp-action@master
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          source: "dist/*"
          target: "/var/www/orium"
          strip_components: 1
```

---

## 📊 Monitoreo y Mantenimiento

### Instalar Monitoring

```bash
# Instalar Netdata (monitoring en tiempo real)
bash <(curl -Ss https://my-netdata.io/kickstart.sh)

# Acceder en: http://tu-vps-ip:19999
```

### Backups Automáticos

```bash
# Crear script de backup
nano /root/backup-supabase.sh
```

```bash
#!/bin/bash
# backup-supabase.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/root/backups"
mkdir -p $BACKUP_DIR

# Backup de PostgreSQL
docker exec supabase-db pg_dump -U postgres postgres > $BACKUP_DIR/db_$DATE.sql

# Backup de volúmenes de Docker
docker run --rm -v supabase_db_data:/data -v $BACKUP_DIR:/backup ubuntu tar czf /backup/volumes_$DATE.tar.gz /data

# Mantener solo últimos 7 días
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "Backup completado: $DATE"
```

```bash
# Hacer ejecutable
chmod +x /root/backup-supabase.sh

# Agregar a crontab (diario a las 2 AM)
crontab -e
0 2 * * * /root/backup-supabase.sh >> /var/log/backup.log 2>&1
```

---

## 🔒 Seguridad

### Firewall

```bash
# Instalar UFW
apt install ufw -y

# Configurar reglas
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp

# Habilitar
ufw enable
```

### Fail2Ban

```bash
# Instalar Fail2Ban
apt install fail2ban -y

# Configurar
cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
nano /etc/fail2ban/jail.local

# Habilitar para SSH y Nginx
systemctl enable fail2ban
systemctl start fail2ban
```

---

## 💰 Costos Estimados

### VPS (Hetzner - Recomendado)
- **CPX21**: 4GB RAM, 2 CPU, 80GB SSD = **€8.21/mes** (~$9 USD)
- **CPX31**: 8GB RAM, 4 CPU, 160GB SSD = **€15.39/mes** (~$17 USD)

### Dominio
- **.com**: ~$12/año
- **.io**: ~$35/año

### Email (Opcional)
- **Postfix local**: Gratis
- **SendGrid relay**: Gratis (100 emails/día)

### **Total Mensual: ~$10-20 USD** 🎉

---

## 📋 Checklist de Deployment

### Pre-deployment
- [ ] VPS contratado y configurado
- [ ] Dominio apuntando al VPS (A records)
- [ ] SSH configurado con keys
- [ ] Docker instalado
- [ ] Nginx instalado

### Supabase Setup
- [ ] Supabase clonado y configurado
- [ ] Variables de entorno configuradas
- [ ] Servicios iniciados con docker-compose
- [ ] Schema de base de datos ejecutado
- [ ] Usuario admin creado

### Frontend Setup
- [ ] Build generado localmente
- [ ] Archivos subidos al VPS
- [ ] Nginx configurado
- [ ] SSL configurado con Let's Encrypt

### Email Setup
- [ ] SMTP configurado (Postfix o relay)
- [ ] DNS records configurados (SPF, DKIM, DMARC)
- [ ] Email de prueba enviado

### Seguridad
- [ ] Firewall configurado
- [ ] Fail2Ban instalado
- [ ] Backups automáticos configurados
- [ ] Monitoring instalado

### Testing
- [ ] Registro de usuario funciona
- [ ] Email de confirmación llega
- [ ] Login funciona
- [ ] Realtime funciona
- [ ] SSL válido (https)

---

## 🎯 Próximos Pasos

1. **Contratar VPS** (Hetzner recomendado)
2. **Configurar dominio** (apuntar a VPS)
3. **Seguir guía de setup** (paso a paso arriba)
4. **Deploy y testing**

¿Quieres que te ayude con algún paso específico?
