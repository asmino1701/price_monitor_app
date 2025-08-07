
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Plus, ExternalLink, AlertCircle } from 'lucide-react';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductAdded: () => void;
}

export function AddProductModal({ isOpen, onClose, onProductAdded }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    url: '',
    name: '',
    description: '',
    targetPrice: '',
    store: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const analyzeUrl = async () => {
    if (!formData.url) return;
    
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/scraper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: formData.url })
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({
          ...prev,
          name: data.title || prev.name,
          store: data.store || prev.store,
          targetPrice: data.price?.toString() || prev.targetPrice
        }));
      }
    } catch (error) {
      console.error('Error analyzing URL:', error);
    }
    setIsAnalyzing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Basic validation
    if (!formData.url || !formData.name || !formData.targetPrice) {
      setError('Por favor completa todos los campos requeridos');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          store: formData.store || detectStore(formData.url)
        })
      });

      if (response.ok) {
        onProductAdded();
        handleClose();
      } else {
        const data = await response.json();
        setError(data.error || 'Error al agregar el producto');
      }
    } catch (error) {
      setError('Error de conexión');
    }
    
    setIsLoading(false);
  };

  const handleClose = () => {
    setFormData({
      url: '',
      name: '',
      description: '',
      targetPrice: '',
      store: ''
    });
    setError('');
    onClose();
  };

  const detectStore = (url: string) => {
    const hostname = url.toLowerCase();
    if (hostname.includes('amazon')) return 'Amazon';
    if (hostname.includes('bestbuy')) return 'Best Buy';
    if (hostname.includes('bhphotovideo') || hostname.includes('bandh')) return 'B&H';
    return 'Other';
  };

  const storeOptions = ['Amazon', 'Best Buy', 'B&H', 'Newegg', 'Other'];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-auto"
          >
            <Card className="shadow-2xl border-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-xl font-semibold">
                  Agregar Producto
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </Button>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                      <AlertCircle className="w-4 h-4" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* URL Field */}
                  <div className="space-y-2">
                    <Label htmlFor="url">URL del Producto *</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="url"
                        type="url"
                        placeholder="https://amazon.com/product-name..."
                        value={formData.url}
                        onChange={(e) => handleInputChange('url', e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={analyzeUrl}
                        disabled={isAnalyzing || !formData.url}
                      >
                        {isAnalyzing ? 'Analizando...' : 'Analizar'}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-600">
                      Pega el enlace del producto desde Amazon, Best Buy, B&H u otra tienda
                    </p>
                  </div>

                  {/* Name Field */}
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre del Producto *</Label>
                    <Input
                      id="name"
                      placeholder="iPhone 15 Pro, MacBook Air M2, etc."
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                    />
                  </div>

                  {/* Description Field */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción (opcional)</Label>
                    <Input
                      id="description"
                      placeholder="Detalles adicionales sobre el producto..."
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                    />
                  </div>

                  {/* Price and Store Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="targetPrice">Precio Objetivo *</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-500">$</span>
                        <Input
                          id="targetPrice"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={formData.targetPrice}
                          onChange={(e) => handleInputChange('targetPrice', e.target.value)}
                          className="pl-8"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="store">Tienda</Label>
                      <select
                        id="store"
                        value={formData.store}
                        onChange={(e) => handleInputChange('store', e.target.value)}
                        className="w-full h-10 px-3 py-2 text-sm rounded-md border border-input bg-background ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="">Detectar automáticamente</option>
                        {storeOptions.map(store => (
                          <option key={store} value={store}>{store}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Preview */}
                  {formData.url && (
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Vista previa
                          </p>
                          <p className="text-xs text-gray-600 truncate max-w-xs">
                            {formData.url}
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(formData.url, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="flex justify-end space-x-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading || !formData.url || !formData.name || !formData.targetPrice}
                    >
                      {isLoading ? (
                        'Agregando...'
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          Agregar Producto
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
