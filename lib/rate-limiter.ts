
import { NextRequest } from 'next/server';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface RequestLog {
  count: number;
  resetTime: number;
}

// In-memory store for rate limiting (in production, use Redis or database)
const requestStore = new Map<string, RequestLog>();

// Default configurations for different endpoints
export const rateLimitConfigs: Record<string, RateLimitConfig> = {
  login: { windowMs: 15 * 60 * 1000, maxRequests: 5 }, // 5 attempts per 15 minutes
  register: { windowMs: 60 * 60 * 1000, maxRequests: 3 }, // 3 registrations per hour
  scraper: { windowMs: 60 * 1000, maxRequests: 10 }, // 10 scraping requests per minute
  products: { windowMs: 60 * 1000, maxRequests: 30 }, // 30 product operations per minute
  default: { windowMs: 60 * 1000, maxRequests: 60 } // 60 requests per minute default
};

export class RateLimiter {
  private config: RateLimitConfig;
  
  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  checkLimit(identifier: string): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const key = identifier;
    
    // Clean up expired entries periodically
    if (Math.random() < 0.01) { // 1% chance to clean up
      this.cleanup();
    }
    
    let requestLog = requestStore.get(key);
    
    if (!requestLog || now > requestLog.resetTime) {
      // First request or window expired
      requestLog = {
        count: 1,
        resetTime: now + this.config.windowMs
      };
      requestStore.set(key, requestLog);
      
      return {
        allowed: true,
        remaining: this.config.maxRequests - 1,
        resetTime: requestLog.resetTime
      };
    }
    
    if (requestLog.count >= this.config.maxRequests) {
      // Rate limit exceeded
      return {
        allowed: false,
        remaining: 0,
        resetTime: requestLog.resetTime
      };
    }
    
    // Increment request count
    requestLog.count++;
    requestStore.set(key, requestLog);
    
    return {
      allowed: true,
      remaining: this.config.maxRequests - requestLog.count,
      resetTime: requestLog.resetTime
    };
  }
  
  private cleanup(): void {
    const now = Date.now();
    for (const [key, log] of requestStore.entries()) {
      if (now > log.resetTime) {
        requestStore.delete(key);
      }
    }
  }
}

export function getClientIdentifier(req: NextRequest): string {
  // Try to get real IP from various headers (for proxy/CDN support)
  const forwardedFor = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const cfConnectingIp = req.headers.get('cf-connecting-ip');
  
  let ip = forwardedFor?.split(',')[0]?.trim() || 
           realIp || 
           cfConnectingIp || 
           req.ip || 
           'unknown';
  
  // For additional security, you could also include user agent or other headers
  const userAgent = req.headers.get('user-agent') || '';
  
  return `${ip}:${userAgent.slice(0, 50)}`; // Limit user agent length
}

export function createRateLimiter(endpoint: keyof typeof rateLimitConfigs = 'default'): RateLimiter {
  const config = rateLimitConfigs[endpoint] || rateLimitConfigs.default;
  return new RateLimiter(config);
}

// Middleware function for easy use in API routes
export function withRateLimit(endpoint: keyof typeof rateLimitConfigs = 'default') {
  const limiter = createRateLimiter(endpoint);
  
  return (req: NextRequest) => {
    const identifier = getClientIdentifier(req);
    const result = limiter.checkLimit(identifier);
    
    return {
      ...result,
      headers: {
        'X-RateLimit-Limit': rateLimitConfigs[endpoint].maxRequests.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
      }
    };
  };
}
