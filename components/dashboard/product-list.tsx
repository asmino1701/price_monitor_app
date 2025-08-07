
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Package, 
  ExternalLink, 
  RefreshCw, 
  Trash2, 
  TrendingDown, 
  TrendingUp,
  AlertTriangle,
  Eye,
  Edit
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description?: string;
  url: string;
  targetPrice: number;
  currentPrice?: number;
  store: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  priceHistory?: Array<{ price: number; checkedAt: string }>;
  _count: { alerts: number };
}

interface ProductListProps {
  products: Product[];
  isLoading: boolean;
  onProductUpdated: () => void;
  onEditProduct?: (product: Product) => void;
}

export function ProductList({ products, isLoading, onProductUpdated, onEditProduct }: ProductListProps) {
  const [updatingProducts, setUpdatingProducts] = useState<Set<string>>(new Set());

  const handleCheckPrice = async (productId: string) => {
    setUpdatingProducts(prev => new Set(prev).add(productId));
    
    try {
      const response = await fetch(`/api/products/${productId}/check-price`, {
        method: 'POST'
      });
      
      if (response.ok) {
        onProductUpdated();
      }
    } catch (error) {
      console.error('Error checking price:', error);
    }
    
    setUpdatingProducts(prev => {
      const newSet = new Set(prev);
      newSet.delete(productId);
      return newSet;
    });
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        onProductUpdated();
      }
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const getPriceStatus = (product: Product) => {
    if (!product.currentPrice) {
      return { status: 'unknown', icon: <AlertTriangle className="w-4 h-4" />, color: 'text-gray-500' };
    }
    
    if (product.currentPrice < product.targetPrice) {
      return { 
        status: 'below', 
        icon: <TrendingDown className="w-4 h-4" />, 
        color: 'text-green-600',
        savings: product.targetPrice - product.currentPrice
      };
    } else {
      return { status: 'above', icon: <TrendingUp className="w-4 h-4" />, color: 'text-red-500' };
    }
  };

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <Card className="h-64">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-20 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No hay productos monitoreados
        </h3>
        <p className="text-gray-600 mb-6">
          Agrega tu primer producto para comenzar a monitorear precios
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product, index) => {
        const priceStatus = getPriceStatus(product);
        const isUpdating = updatingProducts.has(product.id);
        
        return (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4 }}
          >
            <Card className="h-full shadow-sm hover:shadow-md transition-all duration-200 border border-gray-200">
              <CardContent className="p-6">
                {/* Header with store badge */}
                <div className="flex justify-between items-start mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {product.store}
                  </span>
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => window.open(product.url, '_blank')}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                    {onEditProduct && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEditProduct(product)}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteProduct(product.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Product name and description */}
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                  {product.name}
                </h3>
                
                {product.description && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {product.description}
                  </p>
                )}

                {/* Price information */}
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Precio objetivo:</span>
                    <span className="font-semibold text-gray-900">
                      ${product.targetPrice.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Precio actual:</span>
                    <div className="flex items-center space-x-2">
                      <span className={`font-semibold ${priceStatus.color}`}>
                        {product.currentPrice ? `$${product.currentPrice.toFixed(2)}` : 'N/A'}
                      </span>
                      {priceStatus.icon}
                    </div>
                  </div>

                  {priceStatus.savings && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-2">
                      <div className="flex items-center justify-center space-x-2 text-green-700">
                        <TrendingDown className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          ¡Ahorro de ${priceStatus.savings.toFixed(2)}!
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="space-y-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => handleCheckPrice(product.id)}
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Verificando...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Verificar Precio
                      </>
                    )}
                  </Button>
                  
                  {product._count.alerts > 0 && (
                    <div className="text-xs text-center text-gray-500">
                      {product._count.alerts} alerta{product._count.alerts !== 1 ? 's' : ''} activa{product._count.alerts !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
