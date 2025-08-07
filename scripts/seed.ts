
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user (Andrés)
  const adminPassword = await bcrypt.hash('admin123456', 12);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'andresmino1701@gmail.com' },
    update: { role: 'ADMIN' }, // Update role if user already exists
    create: {
      email: 'andresmino1701@gmail.com',
      name: 'Andrés Miño',
      password: adminPassword,
      role: 'ADMIN'
    }
  });

  console.log('👑 Admin user created:', adminUser.email, '- Role:', adminUser.role);

  // Create test user
  const hashedPassword = await bcrypt.hash('johndoe123', 12);
  
  const testUser = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      name: 'John Doe',
      password: hashedPassword,
      role: 'USER'
    }
  });

  console.log('👤 Test user created:', testUser.email, '- Role:', testUser.role);

  // Create sample products
  const sampleProducts = [
    {
      name: 'iPhone 15 Pro',
      description: 'Apple iPhone 15 Pro 128GB - Natural Titanium',
      url: 'https://www.amazon.com/dp/B0CHQXMKTW',
      targetPrice: 999.99,
      currentPrice: 1099.99,
      store: 'Amazon',
      imageUrl: null
    },
    {
      name: 'MacBook Air M2',
      description: 'Apple MacBook Air 13-inch M2 chip 8GB RAM 256GB SSD',
      url: 'https://www.bestbuy.com/site/macbook-air-13/12345',
      targetPrice: 1099.99,
      currentPrice: 1199.99,
      store: 'Best Buy',
      imageUrl: null
    },
    {
      name: 'Sony A7 IV',
      description: 'Sony Alpha 7 IV Full Frame Mirrorless Camera Body',
      url: 'https://www.bhphotovideo.com/c/product/sony-a7iv/12345',
      targetPrice: 2299.99,
      currentPrice: 2498.00,
      store: 'B&H',
      imageUrl: null
    },
    {
      name: 'NVIDIA RTX 4090',
      description: 'NVIDIA GeForce RTX 4090 Graphics Card',
      url: 'https://www.newegg.com/nvidia-rtx-4090/12345',
      targetPrice: 1599.99,
      currentPrice: 1699.99,
      store: 'Newegg',
      imageUrl: null
    }
  ];

  for (const productData of sampleProducts) {
    const product = await prisma.product.create({
      data: {
        ...productData,
        userId: testUser.id
      }
    });

    // Add initial price history
    await prisma.priceHistory.create({
      data: {
        productId: product.id,
        price: productData.currentPrice,
        checkedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) // Random date within last week
      }
    });

    // Add some historical prices
    for (let i = 0; i < 5; i++) {
      const historicalPrice = productData.currentPrice * (0.95 + Math.random() * 0.1);
      await prisma.priceHistory.create({
        data: {
          productId: product.id,
          price: historicalPrice,
          checkedAt: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000) // Daily intervals
        }
      });
    }

    // Create alert if price is below target
    if (productData.currentPrice < productData.targetPrice) {
      await prisma.alert.create({
        data: {
          productId: product.id,
          userId: testUser.id,
          alertType: 'PRICE_DROP',
          message: `El precio de "${productData.name}" bajó a $${productData.currentPrice.toFixed(2)} (objetivo: $${productData.targetPrice.toFixed(2)})`
        }
      });
    }

    console.log(`📱 Product created: ${product.name}`);
  }

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
