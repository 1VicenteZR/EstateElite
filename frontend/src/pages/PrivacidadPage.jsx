import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { contenidoService } from '../services/contenidoService';

const SECCIONES_DEFAULT = [
  { id: 'introduccion', titulo: 'Información que recopilamos', contenido: 'Recopilamos la información que nos proporcionas directamente al crear una cuenta, publicar una propiedad o contactar a un agente: nombre completo, correo electrónico y número de teléfono, fotografía de perfil (opcional), información de propiedades publicadas (dirección, imágenes, precio y descripción) y mensajes intercambiados con otros usuarios dentro de la plataforma.' },
  { id: 'uso', titulo: 'Cómo usamos tu información', contenido: 'Utilizamos tus datos exclusivamente para: operar y mejorar los servicios de EstateElite; facilitar la comunicación entre compradores y agentes; enviarte notificaciones relevantes sobre tu cuenta o propiedades; y garantizar la seguridad de la plataforma y prevenir fraudes.' },
  { id: 'comparticion', titulo: 'Compartir información con terceros', contenido: 'No vendemos ni compartimos tu información personal con terceros con fines comerciales. Podemos compartir datos únicamente cuando sea necesario para cumplir con obligaciones legales, con proveedores de servicios que nos ayudan a operar la plataforma bajo acuerdos de confidencialidad, o cuando el usuario haya dado su consentimiento explícito.' },
  { id: 'seguridad', titulo: 'Seguridad de los datos', contenido: 'Implementamos medidas técnicas y organizativas para proteger tu información: cifrado de contraseñas con bcrypt, conexiones HTTPS, acceso restringido por roles y monitoreo continuo de nuestra infraestructura.' },
  { id: 'derechos', titulo: 'Tus derechos', contenido: 'Tienes derecho a acceder, rectificar o eliminar tu información personal en cualquier momento desde la sección Mi Perfil. Para solicitudes adicionales, contáctanos en privacidad@estateelite.com.' },
  { id: 'cambios', titulo: 'Cambios a esta política', contenido: 'Podemos actualizar esta política ocasionalmente. Te notificaremos por correo electrónico ante cambios significativos. El uso continuo de la plataforma después de la notificación implica tu aceptación de los cambios.' },
];

const Seccion = ({ titulo, children }) => (
  <div className="mb-10">
    <h2 className="font-headline text-[22px] font-bold text-on-surface mb-4 flex items-center gap-3">
      <span className="w-1 h-6 bg-primary rounded-full inline-block flex-shrink-0" />
      {titulo}
    </h2>
    <div className="font-body text-body-lg text-on-surface-variant leading-relaxed space-y-3 ml-4">
      {children}
    </div>
  </div>
);

const PrivacidadPage = () => {
  const [secciones, setSecciones] = useState(SECCIONES_DEFAULT);

  useEffect(() => {
    contenidoService.obtener('privacidad')
      .then((d) => { if (d?.secciones?.length) setSecciones(d.secciones); })
      .catch(() => {});
  }, []);

  const getSec = (id) => secciones.find((s) => s.id === id) || {};
  const Parrafos = ({ texto }) => (texto || '').split('\n\n').map((p, i) => <p key={i}>{p}</p>);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Header */}
      <div className="w-full border-b border-outline-variant bg-white">
        <div className="max-w-container mx-auto px-4 md:px-10 py-12 md:py-16">
          <div className="flex items-center gap-2 text-on-surface-variant font-body text-label-sm mb-4">
            <Link to="/propiedades" className="hover:text-primary transition-colors">Inicio</Link>
            <span>·</span>
            <span>Política de Privacidad</span>
          </div>
          <h1 className="font-headline text-headline-xl md:text-[48px] text-on-surface leading-tight mb-3">
            Política de Privacidad
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Última actualización: 27 de junio de 2026
          </p>
        </div>
      </div>

      <main className="flex-grow py-14">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

            {/* Contenido principal */}
            <article className="lg:col-span-8">
              <div className="bg-white rounded-xl border border-outline-variant p-8 md:p-10 shadow-card">

                <p className="font-body text-body-lg text-on-surface-variant leading-relaxed mb-10">
                  En <strong className="text-on-surface">EstateElite</strong> nos comprometemos a proteger tu información personal. Esta política describe cómo recopilamos, usamos y resguardamos los datos que nos proporcionas al usar nuestra plataforma.
                </p>

                {secciones.map((sec) => (
                  <Seccion key={sec.id} titulo={sec.titulo}>
                    <Parrafos texto={sec.contenido} />
                    {sec.id === 'derechos' && (
                      <p>Para solicitudes adicionales, contáctanos en{' '}
                        <a href="mailto:privacidad@estateelite.com" className="text-primary hover:underline">privacidad@estateelite.com</a>.
                      </p>
                    )}
                  </Seccion>
                ))}
              </div>
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-28 space-y-4">
                <div className="bg-white rounded-xl border border-outline-variant p-6 shadow-card">
                  <p className="font-headline text-[16px] font-bold text-on-surface mb-4">Documentos legales</p>
                  <div className="flex flex-col gap-2">
                    {[
                      { label: 'Política de Privacidad', to: '/privacidad', activo: true },
                      { label: 'Términos de Servicio', to: '/terminos' },
                      { label: 'Política de Cookies', to: '/cookies' },
                    ].map(({ label, to, activo }) => (
                      <Link
                        key={to}
                        to={to}
                        className={`flex items-center gap-2 px-4 py-3 rounded-lg font-body text-body-md transition-colors ${
                          activo
                            ? 'bg-primary/5 text-primary font-semibold border border-primary/20'
                            : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface'
                        }`}
                      >
                        {activo && <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                  <p className="font-headline text-[15px] font-bold text-on-surface mb-2">¿Tienes dudas?</p>
                  <p className="font-body text-body-md text-on-surface-variant mb-4">Nuestro equipo está disponible para resolver cualquier pregunta sobre privacidad.</p>
                  <Link to="/contacto" className="inline-flex items-center gap-2 bg-primary text-white font-body font-semibold text-label-md px-4 py-2.5 rounded-lg hover:bg-primary-container transition-colors">
                    Contáctanos
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PrivacidadPage;
