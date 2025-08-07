
import { z } from 'zod';

// User validation schemas
export const registerSchema = z.object({
  name: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'El nombre no puede exceder 50 caracteres')
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, 'El nombre solo puede contener letras y espacios'),
  
  email: z.string()
    .email('Formato de email inválido')
    .min(5, 'El email debe tener al menos 5 caracteres')
    .max(100, 'El email no puede exceder 100 caracteres')
    .toLowerCase(),
  
  password: z.string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(100, 'La contraseña no puede exceder 100 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
           'La contraseña debe contener al menos: 1 mayúscula, 1 minúscula, 1 número y 1 símbolo')
});

export const loginSchema = z.object({
  email: z.string()
    .email('Formato de email inválido')
    .toLowerCase(),
  
  password: z.string()
    .min(1, 'La contraseña es requerida')
});

// Product validation schemas
export const productSchema = z.object({
  name: z.string()
    .min(2, 'El nombre del producto debe tener al menos 2 caracteres')
    .max(200, 'El nombre del producto no puede exceder 200 caracteres')
    .trim(),
  
  url: z.string()
    .url('URL inválida')
    .refine((url) => {
      try {
        const parsedUrl = new URL(url);
        const allowedDomains = [
          'amazon.com', 'amazon.ca', 'amazon.co.uk', 'amazon.de',
          'bestbuy.com', 'bestbuy.ca',
          'bhphotovideo.com', 'bandh.com',
          'newegg.com', 'newegg.ca',
          'target.com',
          'walmart.com',
          'costco.com',
          'homedepot.com',
          'lowes.com',
          'microcenter.com',
          'adorama.com',
          'frys.com'
        ];
        
        return allowedDomains.some(domain => 
          parsedUrl.hostname.toLowerCase().includes(domain.toLowerCase())
        );
      } catch {
        return false;
      }
    }, 'La URL debe ser de una tienda permitida (Amazon, Best Buy, B&H, Newegg, etc.)'),
  
  targetPrice: z.number()
    .min(0.01, 'El precio objetivo debe ser mayor a $0.01')
    .max(50000, 'El precio objetivo no puede exceder $50,000')
    .multipleOf(0.01, 'El precio debe tener máximo 2 decimales'),
  
  description: z.string()
    .max(500, 'La descripción no puede exceder 500 caracteres')
    .optional()
    .nullable()
});

export const updateProductSchema = productSchema.partial();

// URL validation for scraping
export const urlSchema = z.object({
  url: z.string()
    .url('URL inválida')
    .refine((url) => {
      try {
        const parsedUrl = new URL(url);
        const allowedDomains = [
          'amazon.com', 'amazon.ca', 'amazon.co.uk', 'amazon.de',
          'bestbuy.com', 'bestbuy.ca',
          'bhphotovideo.com', 'bandh.com',
          'newegg.com', 'newegg.ca',
          'target.com',
          'walmart.com',
          'costco.com',
          'homedepot.com',
          'lowes.com',
          'microcenter.com',
          'adorama.com',
          'frys.com'
        ];
        
        return allowedDomains.some(domain => 
          parsedUrl.hostname.toLowerCase().includes(domain.toLowerCase())
        );
      } catch {
        return false;
      }
    }, 'La URL debe ser de una tienda permitida')
    .refine((url) => {
      // Additional security checks
      const parsedUrl = new URL(url);
      
      // Block local/private IPs
      const hostname = parsedUrl.hostname;
      const blockedPatterns = [
        /^localhost$/i,
        /^127\./,
        /^10\./,
        /^192\.168\./,
        /^172\.(1[6-9]|2\d|3[01])\./,
        /^::1$/,
        /^fe80:/i
      ];
      
      return !blockedPatterns.some(pattern => pattern.test(hostname));
    }, 'URL bloqueada por razones de seguridad')
});

// General validation utilities
export const sanitizeString = (str: string): string => {
  if (typeof str !== 'string') return '';
  
  return str
    .trim()
    .replace(/[<>]/g, '') // Remove basic HTML chars
    .replace(/javascript:/gi, '') // Remove javascript protocols
    .replace(/data:/gi, '') // Remove data protocols
    .slice(0, 1000); // Limit length
};

export const sanitizeEmail = (email: string): string => {
  if (typeof email !== 'string') return '';
  
  return email
    .trim()
    .toLowerCase()
    .replace(/[^\w@.-]/g, '') // Only allow alphanumeric, @, ., -
    .slice(0, 100);
};

export const sanitizeUrl = (url: string): string => {
  if (typeof url !== 'string') return '';
  
  try {
    const parsedUrl = new URL(url);
    
    // Ensure HTTPS
    if (parsedUrl.protocol === 'http:') {
      parsedUrl.protocol = 'https:';
    }
    
    // Remove dangerous parameters
    parsedUrl.searchParams.delete('javascript');
    parsedUrl.searchParams.delete('vbscript');
    
    return parsedUrl.toString();
  } catch {
    return '';
  }
};

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type UrlInput = z.infer<typeof urlSchema>;
