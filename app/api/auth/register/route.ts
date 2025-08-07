
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { registerSchema, sanitizeString, sanitizeEmail } from '@/lib/validation';
import { withRateLimit } from '@/lib/rate-limiter';
import { z } from 'zod';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  // Apply rate limiting
  const rateLimitCheck = withRateLimit('register')(req);
  
  if (!rateLimitCheck.allowed) {
    return NextResponse.json(
      { 
        error: 'Demasiados intentos de registro. Intente nuevamente más tarde.',
        retryAfter: Math.ceil((rateLimitCheck.resetTime - Date.now()) / 1000)
      },
      { 
        status: 429,
        headers: rateLimitCheck.headers
      }
    );
  }

  try {
    const body = await req.json();

    // Sanitize inputs
    const sanitizedData = {
      name: sanitizeString(body.name || ''),
      email: sanitizeEmail(body.email || ''),
      password: body.password || ''
    };

    // Validate with Zod
    const validationResult = registerSchema.safeParse(sanitizedData);
    
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Datos de entrada inválidos',
          details: validationResult.error.issues.map(issue => ({
            field: issue.path.join('.'),
            message: issue.message
          }))
        },
        { 
          status: 400,
          headers: rateLimitCheck.headers
        }
      );
    }

    const { name, email, password } = validationResult.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Ya existe un usuario registrado con este email' },
        { 
          status: 400,
          headers: rateLimitCheck.headers
        }
      );
    }

    // Hash password with high security
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user with default role
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'USER'
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true
      }
    });

    return NextResponse.json(
      { 
        message: 'Usuario creado exitosamente', 
        userId: user.id,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      },
      { 
        status: 201,
        headers: rateLimitCheck.headers
      }
    );

  } catch (error) {
    console.error('Registration error:', error);
    
    // Don't expose internal error details
    return NextResponse.json(
      { error: 'Error interno del servidor. Intente nuevamente más tarde.' },
      { 
        status: 500,
        headers: rateLimitCheck.headers
      }
    );
  } finally {
    await prisma.$disconnect();
  }
}
