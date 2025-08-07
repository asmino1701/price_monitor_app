
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { addSecurityHeaders, validateOrigin } from './lib/security-headers';

export async function middleware(req: NextRequest) {
  const response = NextResponse.next();

  // Apply security headers to all responses
  addSecurityHeaders(response);

  // Validate origin for state-changing requests, but skip NextAuth routes
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    // Skip origin validation for NextAuth authentication routes
    const authRoutes = [
      '/api/auth/callback/',
      '/api/auth/signin',
      '/api/auth/signout',
      '/api/auth/csrf',
      '/api/auth/session'
    ];
    
    const isAuthRoute = authRoutes.some(route => 
      req.nextUrl.pathname.startsWith(route)
    );
    
    if (!isAuthRoute) {
      const originValid = validateOrigin(req);
      
      // Enhanced logging for debugging
      const debugInfo = {
        path: req.nextUrl.pathname,
        method: req.method,
        origin: req.headers.get('origin'),
        host: req.headers.get('host'),
        referer: req.headers.get('referer'),
        userAgent: req.headers.get('user-agent')?.slice(0, 100),
        isValid: originValid
      };
      
      console.log('Origin validation check:', debugInfo);
      
      if (!originValid) {
        console.error('Origin validation FAILED:', debugInfo);
        return NextResponse.json(
          { 
            error: 'Solicitud inválida: origen no autorizado',
            details: process.env.NODE_ENV === 'development' ? debugInfo : undefined
          },
          { status: 403 }
        );
      }
    }
  }

  // Protect API routes that require authentication
  if (req.nextUrl.pathname.startsWith('/api/')) {
    // Skip authentication for public routes
    const publicRoutes = [
      '/api/auth/',
      '/api/health'
    ];

    const isPublicRoute = publicRoutes.some(route => 
      req.nextUrl.pathname.startsWith(route)
    );

    if (!isPublicRoute) {
      const token = await getToken({ 
        req, 
        secret: process.env.NEXTAUTH_SECRET 
      });

      if (!token) {
        return NextResponse.json(
          { error: 'No autorizado' },
          { status: 401 }
        );
      }

      // Add user info to headers for downstream consumption
      const requestHeaders = new Headers(req.headers);
      requestHeaders.set('x-user-id', token.id as string);
      requestHeaders.set('x-user-role', token.role as string);
      requestHeaders.set('x-user-email', token.email as string);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }
  }

  // Protect admin routes
  if (req.nextUrl.pathname.startsWith('/admin')) {
    const token = await getToken({ 
      req, 
      secret: process.env.NEXTAUTH_SECRET 
    });

    if (!token || token.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
