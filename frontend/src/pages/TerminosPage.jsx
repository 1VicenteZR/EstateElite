import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { contenidoService } from '../services/contenidoService';

const SECCIONES_DEFAULT = [
  { id: 'aceptacion', titulo: '1. Aceptación de términos', contenido: 'Al acceder y utilizar el sitio web y los servicios de EstateElite (el "Servicio"), usted acepta estar legalmente obligado por estos Términos de Servicio y por nuestra Política de Privacidad. Si no está de acuerdo con cualquier parte de estos términos, no debe utilizar el Servicio.\n\nEstateElite se reserva el derecho de modificar o reemplazar estos términos en cualquier momento. El uso continuado del sitio tras la publicación de cualquier cambio constituye la aceptación de dichos cambios.' },
  { id: 'uso', titulo: '2. Uso de la plataforma', contenido: 'EstateElite proporciona herramientas para la gestión inmobiliaria. No garantizamos que los inmuebles listados estén disponibles en el momento de la consulta, ya que la plataforma actúa como intermediario tecnológico.' },
  { id: 'propiedad', titulo: '3. Propiedad intelectual', contenido: 'Todo el contenido incluido en este sitio, como texto, gráficos, logotipos, iconos, imágenes y software, es propiedad de EstateElite o de sus proveedores de contenido y está protegido por las leyes de propiedad intelectual internacionales.' },
  { id: 'limitacion', titulo: '4. Limitación de responsabilidad', contenido: 'En ningún caso EstateElite, sus directores o empleados serán responsables de cualquier daño indirecto, incidental, especial o consecuente que surja del uso de nuestro servicio o de la imposibilidad de usarlo.' },
  { id: 'ley', titulo: '5. Ley aplicable', contenido: 'Estos términos se regirán e interpretarán de acuerdo con las leyes vigentes del país de operación principal de EstateElite, sin tener en cuenta sus disposiciones sobre conflicto de leyes.\n\nCualquier disputa que surja en relación con estos términos se someterá a la jurisdicción exclusiva de los tribunales competentes de dicha ubicación.' },
];

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const NAV_ITEMS = [
  { id: 'aceptacion', label: 'Aceptación de términos' },
  { id: 'uso', label: 'Uso de la plataforma' },
  { id: 'propiedad', label: 'Propiedad intelectual' },
  { id: 'limitacion', label: 'Limitación de responsabilidad' },
  { id: 'ley', label: 'Ley aplicable' },
];

const Divider = () => <div className="h-px w-full bg-outline-variant my-12" />;

const SeccionHeader = ({ icon, titulo }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="text-primary">{icon}</div>
    <h2 className="font-headline text-[28px] md:text-[32px] font-semibold text-on-surface leading-tight">{titulo}</h2>
  </div>
);

const IconCheck = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const IconHub = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
);

const IconLock = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const IconShield = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const IconScales = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
  </svg>
);

const TerminosPage = () => {
  const [activeId, setActiveId] = useState('aceptacion');
  const [secciones, setSecciones] = useState(SECCIONES_DEFAULT);

  useEffect(() => {
    const handleScroll = () => {
      let current = 'aceptacion';
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 160) current = id;
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    contenidoService.obtener('terminos')
      .then((d) => { if (d?.secciones?.length) setSecciones(d.secciones); })
      .catch(() => {});
  }, []);

  const getSec = (id) => secciones.find((s) => s.id === id) || {};

  const bodyTxt = 'font-body text-body-md text-on-surface-variant leading-relaxed';
  const Parrafos = ({ texto }) => (texto || '').split('\n\n').map((p, i) => <p key={i} className={`${bodyTxt} mb-4 last:mb-0`}>{p}</p>);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Hero */}
      <section className="relative py-20" style={{ background: '#131b2e' }}>
        <div className="max-w-container mx-auto px-4 md:px-10 text-center">
          <h1 className="font-headline text-[40px] md:text-[48px] font-bold text-white leading-tight mb-4">
            Términos de Servicio
          </h1>
          <p className="font-body text-body-lg max-w-2xl mx-auto" style={{ color: '#7c839b' }}>
            Última actualización: 27 de junio de 2026. Por favor, lea detenidamente estas condiciones antes de utilizar nuestra plataforma.
          </p>
        </div>
      </section>

      {/* Content */}
      <main className="flex-grow py-16">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-28">
                <div className="border-l-2 border-outline-variant pl-6 space-y-1">
                  {NAV_ITEMS.map(({ id, label }) => (
                    <a
                      key={id}
                      href={`#${id}`}
                      className={`block py-2 font-body text-label-md transition-all ${
                        activeId === id
                          ? 'text-primary font-semibold border-l-2 border-primary -ml-[26px] pl-6'
                          : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </aside>

            {/* Article */}
            <article className="flex-1 bg-white rounded-xl border border-outline-variant p-8 md:p-12" style={SHADOW}>

              {/* 1. Aceptación */}
              <section id="aceptacion" className="scroll-mt-28 mb-16">
                <SeccionHeader icon={<IconCheck />} titulo={getSec('aceptacion').titulo || '1. Aceptación de términos'} />
                <Parrafos texto={getSec('aceptacion').contenido} />
              </section>

              <Divider />

              {/* 2. Uso */}
              <section id="uso" className="scroll-mt-28 mb-16">
                <SeccionHeader icon={<IconHub />} titulo={getSec('uso').titulo || '2. Uso de la plataforma'} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="p-6 bg-surface-container-low rounded-lg border border-outline-variant">
                    <p className="font-body font-semibold text-label-md text-primary mb-2">Requisitos de Cuenta</p>
                    <p className="font-body text-label-md text-on-surface-variant">Debe proporcionar información veraz, completa y actualizada al crear su cuenta. Es responsable de la seguridad de su contraseña.</p>
                  </div>
                  <div className="p-6 bg-surface-container-low rounded-lg border border-outline-variant">
                    <p className="font-body font-semibold text-label-md text-primary mb-2">Conducta Prohibida</p>
                    <p className="font-body text-label-md text-on-surface-variant">Queda prohibido el uso de la plataforma para actividades fraudulentas, difamatorias o que infrinjan derechos de terceros.</p>
                  </div>
                </div>
                <Parrafos texto={getSec('uso').contenido} />
              </section>

              <Divider />

              {/* 3. Propiedad intelectual */}
              <section id="propiedad" className="scroll-mt-28 mb-16">
                <SeccionHeader icon={<IconLock />} titulo={getSec('propiedad').titulo || '3. Propiedad intelectual'} />
                <div className="mb-6"><Parrafos texto={getSec('propiedad').contenido} /></div>
                <div className="flex items-center gap-6 bg-surface p-6 rounded-xl border-2 border-dashed border-outline-variant">
                  <p className="font-body text-label-md text-on-surface-variant italic">
                    "La reproducción, modificación o distribución del contenido sin permiso previo por escrito de EstateElite está estrictamente prohibida y será perseguida legalmente."
                  </p>
                </div>
              </section>

              <Divider />

              {/* 4. Limitación de responsabilidad */}
              <section id="limitacion" className="scroll-mt-28 mb-16">
                <SeccionHeader icon={<IconShield />} titulo={getSec('limitacion').titulo || '4. Limitación de responsabilidad'} />
                <div className="mb-6"><Parrafos texto={getSec('limitacion').contenido} /></div>
                <div className="p-6 rounded-lg border-l-4" style={{ background: '#ffdad6', borderLeftColor: '#ba1a1a' }}>
                  <p className="font-body font-bold text-label-md mb-2 uppercase tracking-wider" style={{ color: '#93000a' }}>Aviso Importante</p>
                  <p className="font-body text-body-md" style={{ color: '#93000a' }}>
                    EstateElite no se hace responsable de las transacciones financieras realizadas fuera de nuestra plataforma de pago certificada.
                  </p>
                </div>
              </section>

              <Divider />

              {/* 5. Ley aplicable */}
              <section id="ley" className="scroll-mt-28">
                <SeccionHeader icon={<IconScales />} titulo={getSec('ley').titulo || '5. Ley aplicable'} />
                <div className="mb-4"><Parrafos texto={getSec('ley').contenido} /></div>
                <p className={bodyTxt}>
                  Para consultas legales, escríbenos a{' '}
                  <a href="mailto:legal@estateelite.com" className="text-primary hover:underline">legal@estateelite.com</a>.
                </p>
              </section>

            </article>
          </div>
        </div>
      </main>

      {/* CTA Section */}
      <section className="py-14">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="rounded-2xl p-10 md:p-16 flex flex-col items-center text-center" style={{ background: '#fd8a42' }}>
            <h2 className="font-headline text-[28px] md:text-[32px] font-semibold mb-4" style={{ color: '#682c00' }}>
              ¿Tiene dudas legales?
            </h2>
            <p className="font-body text-body-md mb-8 max-w-xl" style={{ color: '#682c00', opacity: 0.9 }}>
              Nuestro equipo legal y de atención al cliente está disponible para aclarar cualquier punto de estos términos y condiciones.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/contacto"
                className="px-8 py-4 rounded-lg font-body font-bold text-label-md transition-all hover:opacity-90 active:scale-95"
                style={{ background: '#682c00', color: '#fff' }}
              >
                Contactar Soporte
              </Link>
              <Link
                to="/privacidad"
                className="px-8 py-4 rounded-lg font-body font-bold text-label-md transition-all border-2 hover:bg-white/10"
                style={{ borderColor: '#682c00', color: '#682c00' }}
              >
                Ver Política de Privacidad
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default TerminosPage;
