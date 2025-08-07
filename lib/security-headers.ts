
import { NextRequest, NextResponse } from 'next/server';

/**
 * Apply security headers to all responses
 */
export function addSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  response.headers.set('X-XSS-Protection', '1; mode=block');
  
  // Prevent clickjacking attacks
  response.headers.set('X-Frame-Options', 'DENY');
  
  // Control referrer information
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Content Security Policy - Adjusted for deployment environment
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://static.cloudflareinsights.com https://*.abacusai.app",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https: wss: https://static.cloudflareinsights.com https://*.abacusai.app",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ');
  
  response.headers.set('Content-Security-Policy', cspDirectives);
  
  // Remove potentially sensitive headers
  response.headers.delete('X-Powered-By');
  response.headers.delete('Server');
  
  return response;
}

/**
 * Validate request origin for CSRF protection
 */
export function validateOrigin(req: NextRequest): boolean {
  // Temporary bypass for deployed environment if needed
  if (process.env.DISABLE_ORIGIN_VALIDATION === 'true') {
    console.log('Origin validation bypassed via environment variable');
    return true;
  }
  
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  const referer = req.headers.get('referer');
  
  // Allow requests without origin (e.g., same-origin requests, direct navigation)
  if (!origin && !referer) {
    return true;
  }
  
  // Check origin if present
  if (origin) {
    try {
      const originUrl = new URL(origin);
      const currentHost = host;
      
      // Allow exact host match
      if (originUrl.host === currentHost) {
        return true;
      }
      
      // For development environments
      const isDevelopment = process.env.NODE_ENV === 'development';
      if (isDevelopment) {
        const allowedDevHosts = [
          'localhost:3000',
          '127.0.0.1:3000',
          'localhost:3001',
          '127.0.0.1:3001'
        ];
        if (allowedDevHosts.includes(originUrl.host)) {
          return true;
        }
      }
      
      // For deployed environments, be more permissive with same domain
      if (currentHost?.includes('.abacusai.app') || currentHost?.includes('.vercel.app') || currentHost?.includes('.preview.')) {
        // Allow if the origin is the same as the current host
        if (originUrl.host === currentHost) {
          return true;
        }
        
        // Also allow if both are from the same base domain
        const originDomain = originUrl.host.split('.').slice(-2).join('.');
        const hostDomain = currentHost.split('.').slice(-2).join('.');
        if (originDomain === hostDomain && (originDomain === 'abacusai.app' || originDomain === 'vercel.app')) {
          return true;
        }
      }
      
      console.warn('Origin validation failed:', {
        origin: originUrl.host,
        host: currentHost,
        path: req.nextUrl.pathname
      });
      
      return false;
      
    } catch (error) {
      console.error('Origin validation error:', error);
      return false;
    }
  }
  
  // Check referer as fallback
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      return refererUrl.host === host;
    } catch {
      return false;
    }
  }
  
  return false;
}

/**
 * Rate limiting key generator
 */
export function generateRateLimitKey(req: NextRequest, endpoint: string): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const cfConnectingIp = req.headers.get('cf-connecting-ip');
  
  let ip = forwardedFor?.split(',')[0]?.trim() || 
           realIp || 
           cfConnectingIp || 
           req.ip || 
           'unknown';
  
  // For additional security, include user agent hash
  const userAgent = req.headers.get('user-agent') || '';
  const uaHash = Buffer.from(userAgent).toString('base64').slice(0, 10);
  
  return `${endpoint}:${ip}:${uaHash}`;
}

/**
 * Sanitize file uploads
 */
export function validateFileUpload(file: File): { valid: boolean; error?: string } {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ];
  
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Tipo de archivo no permitido. Solo se permiten imágenes JPEG, PNG, GIF y WebP.'
    };
  }
  
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'El archivo es demasiado grande. Máximo 5MB permitido.'
    };
  }
  
  return { valid: true };
}
