
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { urlSchema, sanitizeUrl } from '@/lib/validation';
import { withRateLimit } from '@/lib/rate-limiter';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  // Apply rate limiting
  const rateLimitCheck = withRateLimit('scraper')(req);
  
  if (!rateLimitCheck.allowed) {
    return NextResponse.json(
      { 
        error: 'Demasiadas solicitudes de scraping. Intente nuevamente más tarde.',
        retryAfter: Math.ceil((rateLimitCheck.resetTime - Date.now()) / 1000)
      },
      { 
        status: 429,
        headers: rateLimitCheck.headers
      }
    );
  }

  try {
    // Verify authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { 
          status: 401,
          headers: rateLimitCheck.headers
        }
      );
    }

    const body = await req.json();

    // Sanitize input
    const sanitizedUrl = sanitizeUrl(body.url || '');

    // Validate with Zod schema
    const validationResult = urlSchema.safeParse({ url: sanitizedUrl });
    
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'URL inválida',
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

    const { url } = validationResult.data;

    // Parse URL for store detection
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    
    // Determine store type with enhanced detection
    let store = 'Other';
    
    if (hostname.includes('amazon.com') || hostname.includes('amazon.ca') || hostname.includes('amazon.co.uk') || hostname.includes('amazon.de')) {
      store = 'Amazon';
    } else if (hostname.includes('bestbuy.com') || hostname.includes('bestbuy.ca')) {
      store = 'Best Buy';
    } else if (hostname.includes('bhphotovideo.com') || hostname.includes('bandh.com')) {
      store = 'B&H';
    } else if (hostname.includes('newegg.com') || hostname.includes('newegg.ca')) {
      store = 'Newegg';
    } else if (hostname.includes('target.com')) {
      store = 'Target';
    } else if (hostname.includes('walmart.com')) {
      store = 'Walmart';
    } else if (hostname.includes('costco.com')) {
      store = 'Costco';
    } else if (hostname.includes('homedepot.com')) {
      store = 'Home Depot';
    } else if (hostname.includes('lowes.com')) {
      store = 'Lowe\'s';
    } else if (hostname.includes('microcenter.com')) {
      store = 'Micro Center';
    } else if (hostname.includes('adorama.com')) {
      store = 'Adorama';
    }

    // Enhanced mock scraping with realistic price ranges per store
    const priceRanges = {
      'Amazon': { min: 25, max: 2000 },
      'Best Buy': { min: 50, max: 1500 },
      'B&H': { min: 100, max: 3000 },
      'Newegg': { min: 30, max: 2500 },
      'Target': { min: 20, max: 500 },
      'Walmart': { min: 15, max: 800 },
      'Costco': { min: 100, max: 1200 },
      'Home Depot': { min: 25, max: 2000 },
      'Lowe\'s': { min: 30, max: 1800 },
      'Micro Center': { min: 50, max: 3500 },
      'Adorama': { min: 80, max: 4000 },
      'Other': { min: 25, max: 1000 }
    };

    const range = priceRanges[store as keyof typeof priceRanges] || priceRanges.Other;
    const mockPrice = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
    
    const scrapeData = {
      price: mockPrice,
      imageUrl: null,
      title: extractTitleFromUrl(url),
      store,
      success: true,
      lastChecked: new Date().toISOString()
    };

    // Add realistic delay to simulate scraping time
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // In a real implementation, you would:
    // 1. Use puppeteer or cheerio to scrape the actual page
    // 2. Handle different store structures
    // 3. Extract price, title, and image
    // 4. Handle anti-bot measures
    // 5. Use proxies if needed
    // 6. Store results in cache to avoid re-scraping

    return NextResponse.json(
      scrapeData,
      { headers: rateLimitCheck.headers }
    );
    
  } catch (error) {
    console.error('Scraping error:', error);
    
    // Don't expose internal error details
    return NextResponse.json(
      { 
        error: 'Error al obtener información del producto. Verifique la URL e intente nuevamente.',
        success: false 
      }, 
      { 
        status: 500,
        headers: rateLimitCheck.headers
      }
    );
  }
}

function extractTitleFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname;
    const hostname = urlObj.hostname.toLowerCase();
    
    // Store-specific title extraction
    if (hostname.includes('amazon')) {
      // Amazon URLs often have product names in the path
      const match = path.match(/\/([^\/]+)\/dp\/[A-Z0-9]+/);
      if (match) {
        return cleanTitle(match[1]);
      }
    } else if (hostname.includes('bestbuy')) {
      // Best Buy URLs have product names before the SKU
      const match = path.match(/\/([^\/]+)\/(\d+\.p)/);
      if (match) {
        return cleanTitle(match[1]);
      }
    } else if (hostname.includes('bhphotovideo')) {
      // B&H URLs have product names in the path
      const match = path.match(/\/c\/product\/(.+?)\/\d+/);
      if (match) {
        return cleanTitle(match[1]);
      }
    }
    
    // Generic title extraction from URL structure
    const segments = path.split('/').filter(segment => segment.length > 2);
    
    if (segments.length > 0) {
      // Try to find the segment that looks most like a product name
      const productSegment = segments.find(segment => 
        segment.includes('-') && segment.length > 5
      ) || segments[segments.length - 1];
      
      return cleanTitle(productSegment);
    }
    
    return 'Producto Electrónico';
  } catch (error) {
    return 'Producto Electrónico';
  }
}

function cleanTitle(title: string): string {
  return title
    .replace(/[-_]/g, ' ')
    .replace(/\.[^/.]+$/, '') // Remove file extension if present
    .replace(/[^\w\s]/g, ' ') // Remove special characters except letters, numbers, spaces
    .split(' ')
    .filter(word => word.length > 0)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
    .substring(0, 100) // Reasonable length limit
    .trim() || 'Producto Electrónico';
}
