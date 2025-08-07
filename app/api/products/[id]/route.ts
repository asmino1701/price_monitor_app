
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { productSchema } from '@/lib/validation';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const productId = params.id;
    const body = await req.json();

    // Validar los datos de entrada
    const validationResult = productSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const { url, name, description, targetPrice } = validationResult.data;

    // Verificar que el producto pertenezca al usuario
    const existingProduct = await prisma.product.findUnique({
      where: { 
        id: productId,
        userId: session.user.id
      }
    });

    if (!existingProduct) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    // Detectar la tienda basada en la URL
    let store = 'Other';
    if (url.includes('amazon.com')) {
      store = 'Amazon';
    } else if (url.includes('bestbuy.com')) {
      store = 'Best Buy';
    } else if (url.includes('bhphotovideo.com')) {
      store = 'B&H';
    }

    // Actualizar el producto
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        url,
        name,
        description,
        targetPrice,
        store,
        updatedAt: new Date()
      },
      include: {
        priceHistory: {
          orderBy: { checkedAt: 'desc' },
          take: 10
        },
        _count: {
          select: { alerts: true }
        }
      }
    });

    return NextResponse.json(updatedProduct);

  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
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

    // Delete the product (cascade will delete related records)
    await prisma.product.delete({
      where: { id: productId }
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
