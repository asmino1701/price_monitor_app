
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get total products
    const totalProducts = await prisma.product.count({
      where: { userId: session.user.id, isActive: true }
    });

    // Get active alerts
    const activeAlerts = await prisma.alert.count({
      where: { userId: session.user.id, isActive: true }
    });

    // Get price drops (products where current price < target price)
    const productsWithPrices = await prisma.product.findMany({
      where: {
        userId: session.user.id,
        isActive: true,
        currentPrice: { not: null }
      }
    });

    const priceDrops = productsWithPrices.filter(product => 
      product.currentPrice && product.currentPrice < product.targetPrice
    ).length;

    // Calculate total savings (simplified calculation)
    const products = await prisma.product.findMany({
      where: {
        userId: session.user.id,
        isActive: true,
        currentPrice: { not: null }
      }
    });

    const totalSavings = products.reduce((sum, product) => {
      if (product.currentPrice && product.currentPrice < product.targetPrice) {
        return sum + (product.targetPrice - product.currentPrice);
      }
      return sum;
    }, 0);

    return NextResponse.json({
      totalProducts,
      activeAlerts,
      priceDrops,
      totalSavings: Math.max(0, totalSavings)
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
