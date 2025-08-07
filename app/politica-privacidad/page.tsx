
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';

export default function PoliticaPrivacidadPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/" 
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al inicio
          </Link>
          
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mr-4">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Política de Privacidad y Uso de Datos</h1>
              <p className="text-gray-600">Última actualización: 7 de agosto de 2025</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <Card className="shadow-lg border-0">
          <CardContent className="p-8">
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-700 leading-relaxed mb-6">
                En <strong>PriceCheck</strong> (https://pricecheck.abacusai.app/), nos comprometemos a proteger la privacidad de nuestros usuarios y a garantizar la transparencia en el uso de los datos personales. A continuación, te explicamos cómo recopilamos, utilizamos y protegemos tu información.
              </p>

              {/* Sección 1 */}
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Información que recopilamos</h2>
                
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Datos de usuario para login:</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Al iniciar sesión en PriceCheck, almacenamos de manera segura la información necesaria para autenticar tu acceso.
                  </p>
                </div>

                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Cookies:</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Utilizamos una cookie esencial para mantener tu sesión activa y facilitar el proceso de login. Esta cookie no rastrea tu actividad fuera de la aplicación ni se utiliza con fines publicitarios.
                  </p>
                </div>

                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Historial de alertas y preferencias:</h3>
                  <p className="text-gray-700 leading-relaxed">
                    Guardamos tus preferencias de alertas de precio y el historial de productos monitoreados únicamente para ofrecerte el servicio solicitado.
                  </p>
                </div>
              </div>

              {/* Sección 2 */}
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Uso de la información</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  La información recopilada se utiliza exclusivamente para:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>Autenticar tu identidad y mantener tu sesión activa.</li>
                  <li>Enviarte notificaciones y alertas de precio según tus preferencias.</li>
                  <li>Mejorar la experiencia de usuario y el funcionamiento de la aplicación.</li>
                </ul>
              </div>

              {/* Sección 3 */}
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Compartición de datos</h2>
                <p className="text-gray-700 leading-relaxed">
                  No compartimos tus datos personales con terceros para fines comerciales, publicitarios ni de ningún otro tipo, salvo requerimiento legal por parte de autoridades competentes.
                </p>
              </div>

              {/* Sección 4 */}
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Seguridad</h2>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>Implementamos medidas técnicas y organizativas para proteger tus datos contra accesos no autorizados, alteraciones, divulgación o destrucción.</li>
                  <li>La cookie utilizada para el login es segura y solo válida dentro de la aplicación.</li>
                </ul>
              </div>

              {/* Sección 5 */}
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Derechos del usuario</h2>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>Puedes solicitar la eliminación de tu cuenta y de todos tus datos personales en cualquier momento, escribiendo a nuestro soporte.</li>
                  <li>Tienes derecho a acceder, rectificar o actualizar tu información personal.</li>
                </ul>
              </div>

              {/* Sección 6 */}
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Cambios en la política</h2>
                <p className="text-gray-700 leading-relaxed">
                  Nos reservamos el derecho de modificar esta política de privacidad en cualquier momento. Notificaremos cualquier cambio relevante a través de la aplicación o por correo electrónico.
                </p>
              </div>

              {/* Sección 7 */}
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Contacto</h2>
                <p className="text-gray-700 leading-relaxed">
                  Si tienes preguntas sobre esta política o sobre el uso de tus datos, puedes contactarnos en:
                </p>
                <p className="text-blue-600 font-semibold mt-2">
                  <a href="mailto:soporte@abacus.ai" className="hover:underline">
                    soporte@abacus.ai
                  </a>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center">
          <Link 
            href="/auth/register"
            className="inline-flex items-center text-blue-600 hover:text-blue-800"
          >
            Volver al registro
          </Link>
        </div>
      </div>
    </div>
  );
}
