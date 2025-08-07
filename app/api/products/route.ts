
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { productSchema, sanitizeString, sanitizeUrl } from '@/lib/validation';
import { withRateLimit } from '@/lib/rate-limiter';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  // Apply rate limiting
  const rateLimitCheck = withRateLimit('products')(req);
  
  if (!rateLimitCheck.allowed) {
    return NextResponse.json(
      { 
        error: 'Demasiadas solicitudes. Intente nuevamente más tarde.',
        retryAfter: Math.ceil((rateLimitCheck.resetTime - Date.now()) / 1000)
      },
      { 
        status: 429,
        headers: rateLimitCheck.headers
      }
    );
  }

  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { 
          status: 401,
          headers: rateLimitCheck.headers
        }
      );
    }

    const products = await prisma.product.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        priceHistory: {
          orderBy: { checkedAt: 'desc' },
          take: 5 // Get last 5 price entries for mini-chart
        },
        alerts: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
          take: 1
        },
        _count: {
          select: { alerts: true }
        }
      }
    });

    return NextResponse.json(
      products,
      { headers: rateLimitCheck.headers }
    );

  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { 
        status: 500,
        headers: rateLimitCheck.headers
      }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(req: NextRequest) {
  // Apply rate limiting
  const rateLimitCheck = withRateLimit('products')(req);
  
  if (!rateLimitCheck.allowed) {
    return NextResponse.json(
      { 
        error: 'Demasiadas solicitudes. Intente nuevamente más tarde.',
        retryAfter: Math.ceil((rateLimitCheck.resetTime - Date.now()) / 1000)
      },
      { 
        status: 429,
        headers: rateLimitCheck.headers
      }
    );
  }

  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { 
          status: 401,
          headers: rateLimitCheck.headers
        }
      );
    }

    const body = await req.json();

    // Sanitize inputs
    const sanitizedData = {
      name: sanitizeString(body.name || ''),
      url: sanitizeUrl(body.url || ''),
      targetPrice: parseFloat(body.targetPrice) || 0,
      description: body.description ? sanitizeString(body.description) : null
    };

    // Validate with Zod
    const validationResult = productSchema.safeParse(sanitizedData);
    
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

    const { name, url, targetPrice, description } = validationResult.data;

    // Enhanced store detection
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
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

    // Try to scrape initial price securely
    let currentPrice = null;
    let imageUrl = null;
    
    try {
      const scrapeResponse = await fetch(`${req.nextUrl.origin}/api/scraper`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': req.headers.get('authorization') || '',
          'Cookie': req.headers.get('cookie') || ''
        },
        body: JSON.stringify({ url })
      });
      
      if (scrapeResponse.ok) {
        const scrapeData = await scrapeResponse.json();
        currentPrice = scrapeData.price;
        imageUrl = scrapeData.imageUrl;
      }
    } catch (scrapeError) {
      console.warn('Initial scraping failed, continuing without price:', scrapeError);
    }

    const product = await prisma.product.create({
      data: {
        userId: session.user.id,
        url,
        name,
        description,
        targetPrice,
        currentPrice,
        imageUrl,
        store
      },
      include: {
        priceHistory: true,
        alerts: true,
        _count: {
          select: { alerts: true }
        }
      }
    });

    // Add initial price history if we got a price
    if (currentPrice) {
      await prisma.priceHistory.create({
        data: {
          productId: product.id,
          price: currentPrice
        }
      });
    }

    return NextResponse.json(
      product, 
      { 
        status: 201,
        headers: rateLimitCheck.headers
      }
    );

  } catch (error) {
    console.error('Error creating product:', error);
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { 
        status: 500,
        headers: rateLimitCheck.headers
      }
    );
  } finally {
    await prisma.$disconnect();
  }
}
