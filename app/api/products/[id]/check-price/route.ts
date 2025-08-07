
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const productId = params.id;

    // Verify the product belongs to the user
    const product = await prisma.product.findUnique({
      where: { 
        id: productId,
        userId: session.user.id
      }
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Scrape current price
    const scrapeResponse = await fetch(`${req.nextUrl.origin}/api/scraper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: product.url })
    });

    if (!scrapeResponse.ok) {
      return NextResponse.json({ error: 'Failed to check price' }, { status: 500 });
    }

    const scrapeData = await scrapeResponse.json();
    const newPrice = scrapeData.price;

    if (!newPrice) {
      return NextResponse.json({ error: 'Could not extract price' }, { status: 400 });
    }

    // Update product with new price
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { 
        currentPrice: newPrice,
        updatedAt: new Date()
      }
    });

    // Add price history entry
    await prisma.priceHistory.create({
      data: {
        productId: productId,
        price: newPrice
      }
    });

    // Check if we should create an alert (if price dropped below target)
    if (newPrice < product.targetPrice) {
      // Create alert if it doesn't already exist for this price drop
      const existingAlert = await prisma.alert.findFirst({
        where: {
          productId: productId,
          userId: session.user.id,
          alertType: 'PRICE_DROP',
          sentAt: null // Not sent yet
        }
      });

      if (!existingAlert) {
        await prisma.alert.create({
          data: {
            productId: productId,
            userId: session.user.id,
            alertType: 'PRICE_DROP',
            message: `El precio de "${product.name}" bajó a $${newPrice.toFixed(2)} (objetivo: $${product.targetPrice.toFixed(2)})`
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      newPrice,
      previousPrice: product.currentPrice,
      priceDropped: newPrice < product.targetPrice
    });

  } catch (error) {
    console.error('Error checking price:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
