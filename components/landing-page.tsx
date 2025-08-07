
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ShoppingCart, DollarSign, Bell, TrendingDown, Monitor, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export function LandingPage() {
  const features = [
    {
      icon: <Monitor className="w-8 h-8" />,
      title: "Monitoreo Multi-tienda",
      description: "Rastrea precios en Amazon, Best Buy, B&H y más tiendas de EE.UU."
    },
    {
      icon: <Bell className="w-8 h-8" />,
      title: "Alertas Instantáneas",
      description: "Recibe notificaciones por email cuando los precios bajen"
    },
    {
      icon: <TrendingDown className="w-8 h-8" />,
      title: "Historial de Precios",
      description: "Visualiza tendencias y toma decisiones informadas"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Gestión Personal",
      description: "Dashboard personalizado para gestionar tus productos"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-sm bg-white/80 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <DollarSign className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">PriceMonitor</span>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex space-x-3"
            >
              <Button variant="outline" asChild>
                <Link href="/auth/login">Iniciar Sesión</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/register">Registrarse</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Nunca pagues <span className="text-blue-600">de más</span>
              <br />por tecnología
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Monitorea precios de equipos electrónicos en tiempo real. 
              Recibe alertas automáticas cuando tus productos favoritos bajen de precio.
            </p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button size="lg" className="text-lg px-8 py-6" asChild>
                <Link href="/auth/register">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Comenzar Gratis
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Todo lo que necesitas para ahorrar
            </h2>
            <p className="text-xl text-gray-600">
              Potentes herramientas de monitoreo diseñadas para ahorrarte tiempo y dinero
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
              >
                <div className="text-blue-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 md:p-12 text-white"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              ¿Listo para empezar a ahorrar?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Únete a miles de usuarios que ya están ahorrando con PriceMonitor
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/auth/register">
                Crear Cuenta Gratuita
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
