
# 📋 Especificaciones Técnicas - Price Monitor App

## 🏗️ Arquitectura del Sistema

### Arquitectura General
```
┌─────────────────────────────────────────────────────────────┐
│                    Client (Browser)                         │
├─────────────────────────────────────────────────────────────┤
│                 Next.js Frontend                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Pages     │ │ Components  │ │   Hooks     │           │
│  │             │ │             │ │             │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
├─────────────────────────────────────────────────────────────┤
│                 Next.js API Routes                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │    Auth     │ │  Products   │ │   Scraper   │           │
│  │             │ │             │ │             │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
├─────────────────────────────────────────────────────────────┤
│                    Services Layer                           │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ Web Scraper │ │Email Service│ │  Database   │           │
│  │             │ │             │ │   (Prisma)  │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
├─────────────────────────────────────────────────────────────┤
│                External Services                            │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ PostgreSQL  │ │ SMTP Server │ │  Retailers  │           │
│  │             │ │             │ │  (Amazon,   │           │
│  │             │ │             │ │ Best Buy,   │           │
│  │             │ │             │ │ B&H)        │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

## 🗂️ Esquema de Base de Datos

### Modelo de Datos (Prisma Schema)

```prisma
// User Model
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  products Product[]
  
  @@map("users")
}

// Product Model
model Product {
  id          String   @id @default(cuid())
  name        String
  url         String
  currentPrice Float?
  targetPrice Float
  retailer    Retailer
  category    String?
  imageUrl    String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  
  priceHistory PriceHistory[]
  
  @@map("products")
}

// Price History Model
model PriceHistory {
  id        String   @id @default(cuid())
  price     Float
  timestamp DateTime @default(now())
  
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  
  @@map("price_history")
}

// Enums
enum Role {
  USER
  ADMIN
}

enum Retailer {
  AMAZON
  BESTBUY
  BH_PHOTO
}
```

### Relaciones de Datos
- **User → Products**: One-to-Many (Un usuario puede tener múltiples productos)
- **Product → PriceHistory**: One-to-Many (Un producto tiene múltiples registros de precio)
- **User.role**: Enum (USER, ADMIN)
- **Product.retailer**: Enum (AMAZON, BESTBUY, BH_PHOTO)

## 🔧 Stack Tecnológico Detallado

### Frontend Framework
```typescript
// Next.js 14.2.28 with App Router
├── App Router Structure
│   ├── app/
│   │   ├── layout.tsx (Root Layout)
│   │   ├── page.tsx (Home Page)
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   └── dashboard/
│   │       └── page.tsx
│   └── API Routes
│       └── app/api/
│           ├── auth/[...nextauth]/route.ts
│           ├── products/route.ts
│           └── scraper/route.ts
```

### State Management
```typescript
// Zustand Store Example
interface AppStore {
  products: Product[];
  user: User | null;
  isLoading: boolean;
  
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  removeProduct: (id: string) => void;
}

const useAppStore = create<AppStore>((set) => ({
  products: [],
  user: null,
  isLoading: false,
  
  setProducts: (products) => set({ products }),
  addProduct: (product) => set((state) => ({
    products: [...state.products, product]
  })),
  // ... más métodos
}));
```

### Authentication System
```typescript
// NextAuth Configuration
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        // Validation logic
        const user = await validateUser(credentials);
        return user || null;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      return session;
    }
  },
  pages: {
    signIn: '/auth/login',
    signUp: '/auth/register'
  }
};
```

## 🕸️ Web Scraping Engine

### Scraper Architecture
```typescript
interface ScraperConfig {
  retailer: Retailer;
  selectors: {
    price: string;
    title: string;
    image: string;
    availability: string;
  };
  userAgents: string[];
  requestDelay: number;
  maxRetries: number;
}

class WebScraper {
  private config: Record<Retailer, ScraperConfig> = {
    AMAZON: {
      retailer: 'AMAZON',
      selectors: {
        price: '.a-price-whole, .a-price .a-offscreen',
        title: '#productTitle',
        image: '#landingImage',
        availability: '#availability span'
      },
      userAgents: [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      ],
      requestDelay: 2000,
      maxRetries: 3
    },
    // Similar configs for BESTBUY, BH_PHOTO
  };

  async scrapeProduct(url: string): Promise<ScrapedProduct> {
    const retailer = this.detectRetailer(url);
    const config = this.config[retailer];
    
    for (let attempt = 1; attempt <= config.maxRetries; attempt++) {
      try {
        const response = await this.makeRequest(url, config);
        return await this.parseResponse(response, config);
      } catch (error) {
        if (attempt === config.maxRetries) throw error;
        await this.delay(config.requestDelay * attempt);
      }
    }
  }

  private async makeRequest(url: string, config: ScraperConfig) {
    const userAgent = config.userAgents[
      Math.floor(Math.random() * config.userAgents.length)
    ];
    
    return fetch(url, {
      headers: {
        'User-Agent': userAgent,
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    });
  }
}
```

### Anti-Bot Measures
- **User-Agent Rotation**: Pool de user agents reales
- **Request Delays**: Delays aleatorios entre requests
- **Header Spoofing**: Headers de navegador real
- **Retry Logic**: Reintentos con backoff exponencial
- **Rate Limiting**: Máximo de requests por minuto/hora

## 📧 Email System

### Email Service Architecture
```typescript
interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;
  
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendPriceAlert(user: User, product: Product, newPrice: number) {
    const template = this.getPriceAlertTemplate(product, newPrice);
    
    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: template.subject,
      html: template.html,
      text: template.text
    });
  }

  async sendDailySummary(user: User, products: Product[]) {
    const template = this.getDailySummaryTemplate(products);
    
    await this.transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Daily Price Summary - ${new Date().toDateString()}`,
      html: template.html
    });
  }

  private getPriceAlertTemplate(product: Product, newPrice: number): EmailTemplate {
    const savings = product.targetPrice - newPrice;
    
    return {
      subject: `🎉 Price Drop Alert: ${product.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px;">
          <h2 style="color: #10B981;">Price Drop Alert! 📉</h2>
          <div style="border: 1px solid #E5E7EB; border-radius: 8px; padding: 16px;">
            <img src="${product.imageUrl}" alt="${product.name}" style="max-width: 200px; height: auto;">
            <h3>${product.name}</h3>
            <p><strong>Previous Price:</strong> $${product.currentPrice?.toFixed(2)}</p>
            <p><strong>New Price:</strong> <span style="color: #10B981; font-size: 1.2em;">$${newPrice.toFixed(2)}</span></p>
            <p><strong>Your Target:</strong> $${product.targetPrice.toFixed(2)}</p>
            <p><strong>You Save:</strong> <span style="color: #10B981;">$${savings.toFixed(2)}</span></p>
            <a href="${product.url}" style="background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 16px;">Buy Now</a>
          </div>
        </div>
      `,
      text: `Price Drop Alert: ${product.name} is now $${newPrice.toFixed(2)} (was $${product.currentPrice?.toFixed(2)}). You save $${savings.toFixed(2)}! Buy now: ${product.url}`
    };
  }
}
```

## 🔒 Security Implementation

### Input Validation (Zod Schemas)
```typescript
// Product validation schema
const createProductSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(200, 'Name too long')
    .regex(/^[a-zA-Z0-9\s\-_.,()]+$/, 'Invalid characters'),
  
  url: z.string()
    .url('Invalid URL')
    .refine((url) => {
      const allowedDomains = ['amazon.com', 'bestbuy.com', 'bhphotovideo.com'];
      return allowedDomains.some(domain => url.includes(domain));
    }, 'Unsupported retailer'),
  
  targetPrice: z.number()
    .min(0.01, 'Price must be greater than 0')
    .max(99999.99, 'Price too high')
    .multipleOf(0.01, 'Invalid price format'),
  
  category: z.string()
    .max(50, 'Category too long')
    .optional()
});

// Usage in API routes
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = createProductSchema.parse(body);
    
    // Process validated data
    const product = await createProduct(validatedData);
    return NextResponse.json(product);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Rate Limiting Implementation
```typescript
interface RateLimitConfig {
  requests: number;
  window: number; // en milisegundos
}

class RateLimiter {
  private store = new Map<string, { count: number; resetTime: number }>();
  
  constructor(private config: RateLimitConfig) {}
  
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const record = this.store.get(identifier);
    
    if (!record || now > record.resetTime) {
      this.store.set(identifier, {
        count: 1,
        resetTime: now + this.config.window
      });
      return true;
    }
    
    if (record.count >= this.config.requests) {
      return false;
    }
    
    record.count++;
    return true;
  }
}

// Middleware de rate limiting
const authLimiter = new RateLimiter({ requests: 5, window: 15 * 60 * 1000 }); // 5 requests per 15min
const apiLimiter = new RateLimiter({ requests: 100, window: 60 * 1000 }); // 100 requests per minute

export function middleware(request: NextRequest) {
  const ip = request.ip || 'anonymous';
  const path = request.nextUrl.pathname;
  
  if (path.startsWith('/api/auth')) {
    if (!authLimiter.isAllowed(ip)) {
      return new NextResponse('Too Many Requests', { status: 429 });
    }
  } else if (path.startsWith('/api/')) {
    if (!apiLimiter.isAllowed(ip)) {
      return new NextResponse('Too Many Requests', { status: 429 });
    }
  }
  
  return NextResponse.next();
}
```

### Security Headers
```typescript
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  // CSP Header
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:;"
  );
  
  return response;
}
```

## ⚡ Performance Optimizations

### Database Optimizations
```sql
-- Índices para mejorar rendimiento
CREATE INDEX idx_products_user_id ON products(user_id);
CREATE INDEX idx_products_retailer ON products(retailer);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_price_history_product_timestamp ON price_history(product_id, timestamp DESC);

-- Query optimizada para dashboard
SELECT 
  p.*,
  ph.price as latest_price,
  ph.timestamp as price_updated_at
FROM products p
LEFT JOIN LATERAL (
  SELECT price, timestamp
  FROM price_history 
  WHERE product_id = p.id 
  ORDER BY timestamp DESC 
  LIMIT 1
) ph ON true
WHERE p.user_id = $1 
  AND p.is_active = true
ORDER BY p.created_at DESC;
```

### Caching Strategy
```typescript
// SWR con cache personalizado
const fetcher = (url: string) => fetch(url).then(res => res.json());

function useProducts() {
  const { data, error, mutate } = useSWR('/api/products', fetcher, {
    revalidateOnFocus: false,
    revalidateOnMount: true,
    refreshInterval: 5 * 60 * 1000, // 5 minutos
    dedupingInterval: 2000,
  });

  return {
    products: data,
    isLoading: !error && !data,
    isError: error,
    mutate
  };
}

// Memoización de componentes pesados
const ProductChart = memo(({ data }: { data: PriceHistory[] }) => {
  const chartData = useMemo(() => {
    return data.map(item => ({
      date: format(new Date(item.timestamp), 'MMM dd'),
      price: item.price
    }));
  }, [data]);

  return <LineChart data={chartData} />;
});
```

### Bundle Optimization
```javascript
// next.config.js
const nextConfig = {
  // Tree shaking mejorado
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ['lodash-es', 'date-fns']
  },
  
  // Compression
  compress: true,
  
  // Static optimization
  trailingSlash: false,
  
  // Image optimization
  images: {
    domains: ['images.unsplash.com', 'm.media-amazon.com', 'pisces.bbystatic.com'],
    formats: ['image/webp', 'image/avif']
  },
  
  // Webpack optimizations
  webpack: (config, { dev }) => {
    if (!dev) {
      config.optimization.splitChunks.chunks = 'all';
    }
    return config;
  }
};
```

## 📊 Monitoring & Analytics

### Application Metrics
```typescript
interface AppMetrics {
  // Scraping metrics
  scrapingSuccessRate: number;
  avgScrapingTime: number;
  failedScrapes: number;
  
  // Email metrics  
  emailsSent: number;
  emailFailures: number;
  
  // User metrics
  activeUsers: number;
  productsMonitored: number;
  priceDropsDetected: number;
  
  // Performance metrics
  avgResponseTime: number;
  errorRate: number;
  uptime: number;
}

class MetricsCollector {
  private metrics: Map<string, number> = new Map();
  
  increment(metric: string, value = 1) {
    const current = this.metrics.get(metric) || 0;
    this.metrics.set(metric, current + value);
  }
  
  gauge(metric: string, value: number) {
    this.metrics.set(metric, value);
  }
  
  async collectSystemMetrics() {
    // Database connection pool
    const dbConnections = await prisma.$queryRaw`SELECT count(*) FROM pg_stat_activity`;
    this.gauge('db_connections', Number(dbConnections));
    
    // Memory usage
    const memUsage = process.memoryUsage();
    this.gauge('memory_heap_used', memUsage.heapUsed);
    this.gauge('memory_heap_total', memUsage.heapTotal);
    
    // Response times
    const avgResponseTime = await this.calculateAvgResponseTime();
    this.gauge('avg_response_time', avgResponseTime);
  }
}
```

### Error Tracking
```typescript
interface ErrorLog {
  id: string;
  timestamp: Date;
  level: 'error' | 'warn' | 'info';
  message: string;
  stack?: string;
  context: Record<string, any>;
  userId?: string;
  endpoint?: string;
}

class Logger {
  private logs: ErrorLog[] = [];
  
  error(message: string, context?: Record<string, any>) {
    const log: ErrorLog = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      level: 'error',
      message,
      context: context || {},
      stack: new Error().stack
    };
    
    this.logs.push(log);
    console.error(`[ERROR] ${message}`, context);
    
    // Enviar a servicio de logging (Sentry, LogRocket, etc.)
    this.sendToLoggingService(log);
  }
  
  warn(message: string, context?: Record<string, any>) {
    const log: ErrorLog = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      level: 'warn', 
      message,
      context: context || {}
    };
    
    this.logs.push(log);
    console.warn(`[WARN] ${message}`, context);
  }
  
  private async sendToLoggingService(log: ErrorLog) {
    // Implementación para enviar a servicio externo
    if (process.env.NODE_ENV === 'production') {
      // await sentryLogger.captureException(log);
    }
  }
}

// Uso global
const logger = new Logger();
export { logger };
```

## 🧪 Testing Strategy

### Unit Tests
```typescript
// __tests__/lib/scraper.test.ts
import { describe, it, expect, vi } from 'vitest';
import { WebScraper } from '@/lib/scraper';

describe('WebScraper', () => {
  it('should extract price from Amazon product page', async () => {
    const scraper = new WebScraper();
    const mockHTML = '<span class="a-price-whole">299</span>';
    
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve(mockHTML)
    });
    
    const result = await scraper.scrapeProduct('https://amazon.com/product');
    
    expect(result.price).toBe(299);
    expect(result.retailer).toBe('AMAZON');
  });
  
  it('should handle scraping failures gracefully', async () => {
    const scraper = new WebScraper();
    
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    
    await expect(
      scraper.scrapeProduct('https://amazon.com/invalid')
    ).rejects.toThrow('Scraping failed after 3 attempts');
  });
});
```

### Integration Tests
```typescript
// __tests__/api/products.test.ts
import { describe, it, expect } from 'vitest';
import { POST, GET } from '@/app/api/products/route';
import { NextRequest } from 'next/server';

describe('/api/products', () => {
  it('should create a new product', async () => {
    const request = new NextRequest('http://localhost:3000/api/products', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Product',
        url: 'https://amazon.com/test',
        targetPrice: 99.99
      }),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer valid-token'
      }
    });
    
    const response = await POST(request);
    const data = await response.json();
    
    expect(response.status).toBe(201);
    expect(data.name).toBe('Test Product');
    expect(data.targetPrice).toBe(99.99);
  });
});
```

### E2E Tests (Playwright)
```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test('user can login and access dashboard', async ({ page }) => {
  await page.goto('/auth/login');
  
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  await expect(page).toHaveURL('/dashboard');
  await expect(page.locator('h1')).toContainText('Dashboard');
});

test('user can add a product', async ({ page }) => {
  // Login first
  await page.goto('/dashboard');
  
  await page.click('text=Add Product');
  await page.fill('[name="url"]', 'https://amazon.com/test-product');
  await page.fill('[name="targetPrice"]', '99.99');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('.product-card')).toBeVisible();
});
```

## 🚀 Deployment Architecture

### Production Environment
```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  app:
    image: price-monitor:latest
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
    depends_on:
      - postgres
      - redis
    
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: price_monitor
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl
    depends_on:
      - app

volumes:
  postgres_data:
  redis_data:
```

### Load Balancing & Scaling
```nginx
# nginx.conf
upstream app_servers {
    server app1:3000;
    server app2:3000;
    server app3:3000;
}

server {
    listen 80;
    server_name pricemonitor.com;
    
    location / {
        proxy_pass http://app_servers;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    location /api/ {
        proxy_pass http://app_servers;
        proxy_set_header Host $host;
        
        # Rate limiting
        limit_req zone=api burst=20 nodelay;
    }
}
```

## 📈 Performance Benchmarks

### Expected Performance Metrics
- **Page Load Time**: < 2 segundos
- **API Response Time**: < 500ms promedio
- **Scraping Time**: 2-5 segundos por producto
- **Email Delivery**: < 30 segundos
- **Database Query Time**: < 100ms promedio
- **Concurrent Users**: 1000+ usuarios simultáneos
- **Uptime**: 99.9%

### Optimization Targets
- **Bundle Size**: < 500KB JS inicial
- **First Contentful Paint**: < 1.5 segundos
- **Largest Contentful Paint**: < 2.5 segundos
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3 segundos

---

Esta especificación técnica proporciona una visión completa de la arquitectura, implementación y optimizaciones del sistema Price Monitor App. Cada componente está diseñado para ser escalable, mantenible y performante.
