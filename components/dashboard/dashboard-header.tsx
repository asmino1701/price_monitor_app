
'use client';

import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { DollarSign, LogOut, User, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardHeaderProps {
  onAddProduct: () => void;
}

export function DashboardHeader({ onAddProduct }: DashboardHeaderProps) {
  const { data: session } = useSession();

  return (
    <motion.header 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-50 backdrop-blur-sm bg-white/80 border-b border-gray-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <DollarSign className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">PriceMonitor</h1>
              <p className="text-sm text-gray-600">Dashboard</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button onClick={onAddProduct} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Producto
            </Button>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>{session?.user?.name || session?.user?.email}</span>
            </div>
            
            <Button 
              variant="outline" 
              onClick={() => signOut({ callbackUrl: '/' })}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Salir
            </Button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
