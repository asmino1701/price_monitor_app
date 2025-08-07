
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { DashboardHeader } from './dashboard-header';
import { ProductList } from './product-list';
import { AddProductModal } from './add-product-modal';
import { EditProductModal } from './edit-product-modal';
import { StatsCards } from './stats-cards';
import { motion } from 'framer-motion';

export function DashboardContent() {
  const { data: session } = useSession();
  const [products, setProducts] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeAlerts: 0,
    priceDrops: 0,
    totalSavings: 0
  });

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
    setIsLoading(false);
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  useEffect(() => {
    if (session) {
      fetchProducts();
      fetchStats();
    }
  }, [session]);

  const handleProductAdded = () => {
    fetchProducts();
    fetchStats();
    setIsAddModalOpen(false);
  };

  const handleProductUpdated = () => {
    fetchProducts();
    fetchStats();
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleProductEdited = () => {
    fetchProducts();
    fetchStats();
    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  if (!session) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader onAddProduct={() => setIsAddModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
            <h2 className="text-2xl font-bold mb-2">
              ¡Bienvenido de vuelta, {session.user?.name || 'Usuario'}!
            </h2>
            <p className="opacity-90">
              Gestiona tus productos monitoreados y mantente al día con los mejores precios
            </p>
          </div>

          {/* Stats Cards */}
          <StatsCards stats={stats} />

          {/* Products Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Productos Monitoreados
              </h3>
              <div className="text-sm text-gray-600">
                {products.length} producto{products.length !== 1 ? 's' : ''}
              </div>
            </div>
            
            <ProductList 
              products={products}
              isLoading={isLoading}
              onProductUpdated={handleProductUpdated}
              onEditProduct={handleEditProduct}
            />
          </div>
        </motion.div>
      </main>

      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductAdded={handleProductAdded}
      />

      <EditProductModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingProduct(null);
        }}
        onProductUpdated={handleProductEdited}
        product={editingProduct}
      />
    </div>
  );
}
