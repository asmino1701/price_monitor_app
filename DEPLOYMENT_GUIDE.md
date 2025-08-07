
# 🚀 Guía Completa de Deployment en Vercel

Esta guía te llevará paso a paso para deployar tu aplicación Price Monitor en Vercel.

## 📋 Pre-requisitos

- [x] Cuenta en GitHub
- [x] Cuenta en Vercel (gratis)
- [x] Código fuente descargado
- [x] Base de datos PostgreSQL en la nube

## 🗄️ Paso 1: Configurar Base de Datos en la Nube

### Opción A: Vercel Postgres (Recomendado)
```bash
# Instalar Vercel CLI
npm install -g vercel

# Login en Vercel
vercel login

# En tu proyecto, agregar Postgres
vercel postgres create
```

### Opción B: Supabase (Gratis)
1. Ve a [supabase.com](https://supabase.com)
2. Crear nuevo proyecto
3. Copiar la URL de conexión de PostgreSQL

### Opción C: PlanetScale (MySQL)
1. Ve a [planetscale.com](https://planetscale.com)
2. Crear nueva base de datos
3. Copiar string de conexión

## 📁 Paso 2: Preparar el Proyecto

### 2.1 Estructura de Archivos
Asegúrate de que tu proyecto tenga esta estructura:
```
price-monitor-app/
├── package.json
├── next.config.js
├── tailwind.config.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── app/
├── components/
├── lib/
└── README.md
```

### 2.2 Verificar package.json
```json
{
  "name": "price-monitor-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "postinstall": "prisma generate"
  },
  "dependencies": {
    // Todas las dependencias ya están incluidas
  }
}
```

### 2.3 Configurar next.config.js
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingRoot: process.cwd(),
  },
  images: {
    domains: ['images.unsplash.com', 'via.placeholder.com'],
  },
  // Configuración para Vercel
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  }
}

module.exports = nextConfig
```

## 🐙 Paso 3: Subir a GitHub

### 3.1 Inicializar Git
```bash
git init
git add .
git commit -m "Initial commit: Price Monitor App"
```

### 3.2 Crear Repositorio en GitHub
1. Ve a [github.com](https://github.com)
2. Crear nuevo repositorio: `price-monitor-app`
3. **No** inicializar con README

### 3.3 Conectar y Subir
```bash
git remote add origin https://github.com/tu-usuario/price-monitor-app.git
git branch -M main
git push -u origin main
```

## ⚡ Paso 4: Deploy en Vercel

### 4.1 Conectar Proyecto
1. Ve a [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Importar desde GitHub
4. Seleccionar `price-monitor-app`

### 4.2 Configurar Variables de Entorno

En el dashboard de Vercel, en Settings → Environment Variables:

```env
# Base de Datos
DATABASE_URL=postgresql://usuario:contraseña@host:puerto/database
# Ejemplo Supabase:
# DATABASE_URL=postgresql://postgres:tupassword@db.xxxxxxxxxxxxxxxxxxxx.supabase.co:5432/postgres

# NextAuth
NEXTAUTH_URL=https://tu-app.vercel.app
NEXTAUTH_SECRET=un-secret-muy-seguro-de-al-menos-32-caracteres

# Email SMTP (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu-email@gmail.com
EMAIL_PASS=tu-contraseña-de-aplicacion-gmail

# Opcional: Cron Secret para tareas programadas
CRON_SECRET=secret-para-cron-jobs
```

### 4.3 Configurar Build Settings
- **Build Command**: `next build`
- **Output Directory**: `.next` (default)
- **Install Command**: `yarn install` (default)

## 🗃️ Paso 5: Configurar Base de Datos en Producción

### 5.1 Ejecutar Migraciones
```bash
# Instalar Vercel CLI si no está instalado
npm install -g vercel

# Conectar con tu proyecto
vercel link

# Ejecutar migraciones
vercel exec -- npx prisma migrate deploy

# Generar cliente Prisma
vercel exec -- npx prisma generate

# Ejecutar seed (crear usuario admin)
vercel exec -- npx prisma db seed
```

### 5.2 Alternativa: Script de Deployment
Crear archivo `scripts/deploy.sh`:
```bash
#!/bin/bash
echo "🚀 Deploying to production..."

# Ejecutar migraciones
npx prisma migrate deploy
echo "✅ Migrations applied"

# Generar cliente
npx prisma generate
echo "✅ Prisma client generated"

# Ejecutar seed si es primera vez
npx prisma db seed
echo "✅ Database seeded"

echo "🎉 Deployment completed!"
```

## ⏰ Paso 6: Configurar Cron Jobs (Opcional)

### 6.1 Crear API Endpoint para Cron
Crear archivo `app/api/cron/check-prices/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { checkAllProductPrices } from '@/lib/scraper';

export async function POST(request: NextRequest) {
  // Verificar que viene de Vercel Cron
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    await checkAllProductPrices();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cron job failed:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
```

### 6.2 Configurar Vercel Cron
Crear archivo `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/cron/check-prices",
      "schedule": "0 9 * * *"
    }
  ]
}
```

## 🔧 Paso 7: Verificar Deployment

### 7.1 URLs Importantes
- **App Principal**: `https://tu-app.vercel.app`
- **Dashboard**: `https://tu-app.vercel.app/dashboard`
- **API Health**: `https://tu-app.vercel.app/api/auth/providers`

### 7.2 Tests Post-Deploy
```bash
# Test de la aplicación
curl https://tu-app.vercel.app/api/auth/providers

# Test del cron (si configurado)
curl -X POST https://tu-app.vercel.app/api/cron/check-prices \
  -H "Authorization: Bearer tu-cron-secret"
```

## 🎯 Paso 8: Configuración de Dominio (Opcional)

### 8.1 Dominio Personalizado
1. En Vercel Dashboard → Settings → Domains
2. Agregar tu dominio: `mi-price-monitor.com`
3. Configurar DNS records según instrucciones

### 8.2 Actualizar Variables de Entorno
```env
NEXTAUTH_URL=https://mi-price-monitor.com
```

## 📊 Monitoreo Post-Deploy

### 8.1 Logs de Vercel
```bash
# Ver logs en tiempo real
vercel logs tu-app.vercel.app

# Logs de una función específica
vercel logs tu-app.vercel.app --function=api/products
```

### 8.2 Métricas Importantes
- **Response Time**: < 2 segundos
- **Error Rate**: < 1%
- **Uptime**: > 99.9%
- **Database Connections**: Monitoreadas

## 🚨 Solución de Problemas

### Build Failures
```bash
# Error común: Missing environment variables
# Solución: Verificar todas las variables en Vercel Dashboard

# Error: Prisma client not generated
# Solución: Agregar postinstall script en package.json
"postinstall": "prisma generate"
```

### Runtime Errors
```bash
# Error: Database connection failed
# Verificar DATABASE_URL en variables de entorno

# Error: NextAuth configuration
# Verificar NEXTAUTH_URL y NEXTAUTH_SECRET
```

### Performance Issues
```bash
# Habilitar Edge Runtime donde sea posible
export const runtime = 'edge';

# Optimizar imágenes
import { Image } from 'next/image';
```

## 🔄 Updates y Redeploys

### Deployment Automático
Cada push a `main` branch triggerea auto-deploy:
```bash
git add .
git commit -m "Update: nueva característica"
git push origin main
```

### Manual Deploy
```bash
vercel --prod
```

## 📱 Configuración PWA (Opcional)

### Agregar Manifest
Crear `public/manifest.json`:
```json
{
  "name": "Price Monitor",
  "short_name": "PriceMonitor",
  "description": "Monitor precios de productos",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#000000",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    }
  ]
}
```

## ✅ Checklist Final

- [ ] ✅ Proyecto subido a GitHub
- [ ] ✅ Vercel conectado al repositorio
- [ ] ✅ Variables de entorno configuradas
- [ ] ✅ Base de datos en la nube configurada
- [ ] ✅ Migraciones ejecutadas
- [ ] ✅ Seed data creada (usuario admin)
- [ ] ✅ Build exitoso
- [ ] ✅ App funcionando en URL de Vercel
- [ ] ✅ Login/Register funcionando
- [ ] ✅ Dashboard accesible
- [ ] ✅ Scraping de prueba exitoso
- [ ] ✅ Email de prueba enviado
- [ ] ✅ Cron jobs configurados (opcional)

## 🎉 ¡Felicitaciones!

Tu Price Monitor App está ahora deployada en Vercel y lista para usar. 

**URLs Importantes:**
- 🌐 **App**: https://tu-app.vercel.app
- 👤 **Admin**: andresmino1701@gmail.com
- 📧 **Notificaciones**: configuradas

**Próximos Pasos:**
1. Agregar productos para monitorear
2. Configurar precios objetivo
3. Verificar que lleguen los emails
4. Personalizar según necesidades

¡Disfruta monitoreando precios! 🛍️💰
