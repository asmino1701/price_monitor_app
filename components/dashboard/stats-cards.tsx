
'use client';

import { motion } from 'framer-motion';
import { Package, Bell, TrendingDown, DollarSign } from 'lucide-react';

interface StatsCardsProps {
  stats: {
    totalProducts: number;
    activeAlerts: number;
    priceDrops: number;
    totalSavings: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Productos Monitoreados',
      value: stats.totalProducts,
      icon: <Package className="w-6 h-6" />,
      color: 'bg-blue-500'
    },
    {
      title: 'Alertas Activas',
      value: stats.activeAlerts,
      icon: <Bell className="w-6 h-6" />,
      color: 'bg-yellow-500'
    },
    {
      title: 'Bajadas de Precio',
      value: stats.priceDrops,
      icon: <TrendingDown className="w-6 h-6" />,
      color: 'bg-green-500'
    },
    {
      title: 'Ahorro Total',
      value: `$${stats.totalSavings.toFixed(2)}`,
      icon: <DollarSign className="w-6 h-6" />,
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -4 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {card.value}
              </p>
            </div>
            <div className={`${card.color} p-3 rounded-lg text-white`}>
              {card.icon}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
