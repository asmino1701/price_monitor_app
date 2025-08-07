
# 🛒 Price Monitor App

Una aplicación web completa para monitorear precios de productos electrónicos y recibir notificaciones por email cuando los precios caigan por debajo de un umbral establecido.

## 🚀 Características Principales

- **Monitoreo Automático**: Verificación diaria de precios de productos
- **Notificaciones Email**: Alertas automáticas cuando los precios bajan
- **Dashboard Intuitivo**: Interfaz web para gestionar productos monitoreados
- **Autenticación Segura**: Sistema de login/registro con NextAuth.js
- **Web Scraping**: Extracción automática de precios de retailers populares
- **Verificación Manual**: Botón para chequear precios instantáneamente
- **Análisis de Datos**: Estadísticas y gráficos de seguimiento de precios

## 🛍️ Retailers Soportados

- **Amazon** (amazon.com)
- **Best Buy** (bestbuy.com) 
- **B&H Photo** (bhphotovideo.com)

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Next.js 14.2.28** - Framework React de producción
- **React 18.2.0** - Librería de UI
- **TypeScript 5.2.2** - Tipado estático
- **Tailwind CSS 3.3.3** - Framework de CSS utility-first
- **Framer Motion 10.18.0** - Animaciones

### Backend & Base de Datos
- **Next.js API Routes** - Backend serverless
- **Prisma 6.7.0** - ORM para base de datos
- **PostgreSQL** - Base de datos relacional
- **NextAuth.js 4.24.11** - Autenticación

### UI Components
- **Radix UI** - Componentes base accesibles
- **Shadcn/ui** - Sistema de componentes
- **Lucide React 0.446.0** - Íconos
- **React Hook Form 7.53.0** - Manejo de formularios
- **Zod 3.23.8** - Validación de esquemas

### Utilities & Tools
- **bcryptjs 2.4.3** - Hash de contraseñas
- **jsonwebtoken 9.0.2** - Manejo de JWT tokens
- **date-fns 3.6.0** - Manipulación de fechas
- **React Hot Toast 2.4.1** - Notificaciones
- **SWR 2.2.4** - Data fetching
- **Zustand 5.0.3** - Estado global

### Scraping & Email
- **Custom Web Scraper** - Extracción de precios
- **Nodemailer** (integrado) - Envío de emails
- **User-Agent Rotation** - Evitar bloqueos de scraping

## 📁 Estructura del Proyecto

```
app/
├── app/                          # App Router de Next.js
│   ├── api/                      # API Routes
│   │   ├── auth/                 # Endpoints de autenticación
│   │   ├── dashboard/            # Endpoints del dashboard
│   │   ├── products/             # CRUD de productos
│   │   └── scraper/              # Endpoint de scraping
│   ├── auth/                     # Páginas de autenticación
│   ├── dashboard/                # Dashboard principal
│   └── layout.tsx                # Layout principal
├── components/                   # Componentes React
│   ├── auth/                     # Componentes de autenticación
│   ├── dashboard/                # Componentes del dashboard
│   ├── ui/                       # Componentes base (shadcn/ui)
│   └── layout/                   # Componentes de layout
├── lib/                          # Utilities y configuraciones
│   ├── auth.ts                   # Configuración NextAuth
│   ├── db.ts                     # Cliente Prisma
│   ├── scraper.ts                # Lógica de web scraping
│   ├── email.ts                  # Sistema de emails
│   └── validations.ts            # Esquemas Zod
├── prisma/                       # Configuración de base de datos
│   ├── schema.prisma             # Esquema de la BD
│   └── migrations/               # Migraciones
├── scripts/                      # Scripts utilitarios
│   └── seed.ts                   # Seed de datos iniciales
├── types/                        # Definiciones TypeScript
└── middleware.ts                 # Middleware de Next.js
```

## ⚙️ Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- PostgreSQL 12+
- Yarn o npm

### 1. Clonar e Instalar Dependencias

```bash
# Clonar el repositorio
git clone <tu-repositorio>
cd price-monitor-app

# Instalar dependencias
yarn install
# o
npm install
```

### 2. Configurar Variables de Entorno

Crear archivo `.env.local`:

```env
# Base de Datos
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/price_monitor"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="tu-secret-super-seguro-aqui"

# Email (Configurar según tu proveedor)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="tu-email@gmail.com"
EMAIL_PASS="tu-contraseña-de-aplicacion"

# Opcional: API Keys para servicios externos
# OPENAI_API_KEY="tu-api-key"
```

### 3. Configurar Base de Datos

```bash
# Ejecutar migraciones
npx prisma migrate dev

# Generar cliente Prisma
npx prisma generate

# Seed datos iniciales (usuario admin)
npx prisma db seed
```

### 4. Ejecutar en Desarrollo

```bash
yarn dev
# o
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🚀 Deployment en Vercel

### Paso a Paso

1. **Preparar el Proyecto**
   ```bash
   # Construir para producción
   yarn build
   ```

2. **Subir a GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

3. **Deployment en Vercel**
   - Ve a [vercel.com](https://vercel.com)
   - Conecta tu repositorio de GitHub
   - Configura las variables de entorno en Vercel
   - Deploy automático

4. **Configurar Base de Datos en Producción**
   - Usar Vercel Postgres, Supabase, o PlanetScale
   - Actualizar `DATABASE_URL` en variables de entorno
   - Ejecutar migraciones en producción:
   ```bash
   npx prisma migrate deploy
   ```

### Variables de Entorno en Vercel

Agregar en el panel de Vercel:
```
DATABASE_URL=tu-url-de-bd-produccion
NEXTAUTH_URL=https://tu-dominio.vercel.app
NEXTAUTH_SECRET=secret-de-produccion
EMAIL_HOST=tu-servidor-smtp
EMAIL_PORT=587
EMAIL_USER=tu-email
EMAIL_PASS=contraseña-aplicacion
```

## 📊 Funcionalidades Detalladas

### 1. Sistema de Autenticación
- Registro de usuarios con email/contraseña
- Login seguro con NextAuth.js
- Roles de usuario (USER, ADMIN)
- Hash de contraseñas con bcrypt
- Protección de rutas

### 2. Gestión de Productos
- **Agregar Productos**: URL de producto + precio objetivo
- **Editar/Eliminar**: CRUD completo
- **Categorización**: Por tipo de producto
- **Estado**: Activo/Inactivo para monitoreo

### 3. Web Scraping
- **Extracción Automática**: Precios y metadatos
- **Anti-Bot Protection**: User-agent rotation, delays
- **Error Handling**: Reintentos y logging
- **Soporte Multi-Retailer**: Amazon, Best Buy, B&H

### 4. Sistema de Notificaciones
- **Email Automático**: Cuando precio cae por debajo del umbral
- **Resumen Diario**: Estado de todos los productos
- **Templates HTML**: Emails atractivos y responsivos
- **Configuración Personalizable**: Frecuencia y tipos

### 5. Dashboard Analytics
- **Gráficos de Precios**: Historial temporal con Chart.js
- **Estadísticas**: Ahorros totales, productos monitoreados
- **Filtros**: Por retailer, categoría, rango de precios
- **Exportación**: Datos en CSV/JSON

### 6. Seguridad
- **Rate Limiting**: Protección contra spam/DDoS
- **Input Validation**: Zod schemas en frontend y backend
- **CSRF Protection**: Tokens en formularios
- **XSS Prevention**: Sanitización de inputs
- **SQL Injection**: Uso de Prisma ORM
- **Secure Headers**: CSP, HSTS, etc.

## 🤖 Automatización (Cron Jobs)

### Configuración del Daemon de Monitoreo
```javascript
// Ejemplo de cron job para verificar precios diariamente
const cron = require('node-cron');

// Ejecutar todos los días a las 9:00 AM
cron.schedule('0 9 * * *', async () => {
  await checkAllProductPrices();
  await sendDailySummaryEmails();
});
```

### Para Vercel (usando Vercel Cron)
```javascript
// api/cron/check-prices.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  
  // Verificar que viene de Vercel Cron
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  await checkAllProductPrices();
  res.status(200).json({ message: 'Prices checked successfully' });
}
```

## 🧪 Testing

```bash
# Ejecutar tests
yarn test

# Type checking
yarn type-check

# Linting
yarn lint

# Construir para producción
yarn build
```

## 📈 Monitoreo y Logs

### Estructura de Logs
```javascript
// Logs estructurados para debugging
{
  timestamp: "2024-08-07T10:00:00Z",
  level: "info",
  action: "price_check",
  productId: "123",
  retailer: "amazon",
  currentPrice: 299.99,
  targetPrice: 250.00,
  priceDropped: false
}
```

### Métricas Importantes
- Tiempo de respuesta del scraper
- Tasa de éxito del scraping
- Emails enviados vs. fallidos
- Productos monitoreados activamente
- Usuarios activos

## 🔧 Mantenimiento

### Tareas Regulares
1. **Actualizar User-Agents**: Para evitar bloqueos
2. **Monitorear Límites**: Rate limits de los retailers
3. **Backup de BD**: Programar backups regulares
4. **Actualizar Dependencias**: Mantener librerías al día
5. **Revisar Logs**: Identificar problemas de scraping

### Solución de Problemas Comunes

**Scraping Bloqueado**:
```bash
# Verificar status del scraper
curl -X POST /api/scraper/test
```

**Emails No Enviados**:
```bash
# Verificar configuración SMTP
node scripts/test-email.js
```

**Error de Base de Datos**:
```bash
# Verificar conexión
npx prisma db pull
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crear branch de feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit cambios (`git commit -m 'Agregar nueva característica'`)
4. Push al branch (`git push origin feature/nueva-caracteristica`)
5. Abrir Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 👥 Contacto

- **Desarrollador**: Asistente AI de Abacus.AI
- **Email Administrador**: andresmino1701@gmail.com
- **Proyecto**: Sistema de Monitoreo de Precios

## 🎯 Roadmap

### Próximas Características
- [ ] App móvil React Native
- [ ] Más retailers (Walmart, Target, Newegg)
- [ ] Análisis predictivo de precios con ML
- [ ] Sistema de wishlist compartida
- [ ] API pública para desarrolladores
- [ ] Integración con Telegram/Discord
- [ ] Comparación de precios históricos
- [ ] Alertas de stock disponible

---

**¡Gracias por usar Price Monitor App! 🚀**

Para soporte técnico o preguntas, no dudes en contactar al administrador.
