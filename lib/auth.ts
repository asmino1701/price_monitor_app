
import { AuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { loginSchema, sanitizeEmail } from './validation';
import { createRateLimiter } from './rate-limiter';

const prisma = new PrismaClient();
const loginLimiter = createRateLimiter('login');

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Credenciales requeridas');
        }

        // Rate limiting for login attempts
        const clientIp = req?.headers?.['x-forwarded-for'] || 
                        req?.headers?.['x-real-ip'] || 
                        'unknown';
        
        const rateLimitResult = loginLimiter.checkLimit(`login:${clientIp}:${credentials.email}`);
        
        if (!rateLimitResult.allowed) {
          const waitTime = Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000 / 60);
          throw new Error(`Demasiados intentos de inicio de sesión. Intente nuevamente en ${waitTime} minutos.`);
        }

        try {
          // Sanitize and validate input
          const sanitizedEmail = sanitizeEmail(credentials.email);
          
          const validationResult = loginSchema.safeParse({
            email: sanitizedEmail,
            password: credentials.password
          });

          if (!validationResult.success) {
            throw new Error('Formato de credenciales inválido');
          }

          const { email, password } = validationResult.data;

          const user = await prisma.user.findUnique({
            where: { email },
            select: {
              id: true,
              email: true,
              name: true,
              password: true,
              role: true,
              image: true,
              emailVerified: true
            }
          });

          if (!user) {
            throw new Error('Credenciales inválidas');
          }

          const isValidPassword = await bcrypt.compare(password, user.password);

          if (!isValidPassword) {
            throw new Error('Credenciales inválidas');
          }

          // Return user data (excluding password)
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            image: user.image,
            emailVerified: user.emailVerified
          };

        } catch (error) {
          console.error('Auth error:', error);
          
          // Generic error message to prevent information leakage
          if (error instanceof Error) {
            throw error;
          }
          
          throw new Error('Error de autenticación');
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60 // 24 hours
  },
  pages: {
    signIn: '/auth/login'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.emailVerified = user.emailVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.emailVerified = token.emailVerified as Date | null;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      // Log successful sign-in attempts
      console.log(`Sign-in attempt for user: ${user?.email}, account type: ${account?.provider}`);
      return true;
    },
    async redirect({ url, baseUrl }) {
      // Ensure redirects are to the same origin
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    }
  },
  events: {
    async signIn({ user, account, profile }) {
      console.log('User signed in:', user.email);
    },
    async signOut({ token }) {
      console.log('User signed out:', token?.email);
    }
  }
};
