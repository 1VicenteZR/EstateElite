import { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { contenidoService } from '../services/contenidoService';

const SECCIONES_DEFAULT = [
  { id: 'que-son',   titulo: '¿Qué son las cookies?', contenido: 'Las cookies son pequeños archivos de texto que los sitios web almacenan en tu ordenador o dispositivo móvil mientras navegas. Permiten que el sitio recuerde tus acciones y preferencias (como inicio de sesión, idioma, tamaño de fuente y otras preferencias de visualización) durante un periodo de tiempo, para que no tengas que volver a introducirlas cada vez que regresas al sitio o navegas de una página a otra.' },
  { id: 'esenciales', titulo: 'Esenciales', contenido: 'Necesarias para el funcionamiento básico del sitio, como la navegación y el acceso a áreas seguras. El sitio no puede funcionar correctamente sin estas cookies.' },
  { id: 'analiticas', titulo: 'Analíticas', contenido: 'Nos ayudan a entender cómo los visitantes interactúan con la web, recopilando y proporcionando información de forma anónima para mejorar nuestros servicios.' },
  { id: 'marketing',  titulo: 'Marketing', contenido: 'Utilizadas para rastrear a los visitantes a través de las webs. La intención es mostrar anuncios relevantes para el usuario individual.' },
  { id: 'gestion',   titulo: '¿Cómo gestionar las cookies?', contenido: 'Puedes retirar o modificar tu consentimiento en cualquier momento usando el botón "Gestionar Preferencias". Además, la mayoría de los navegadores te permiten ver qué cookies tienes y eliminarlas de forma individual, bloquear cookies de terceros o de sitios específicos, y eliminar todas las cookies al cerrar el navegador.' },
];

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const Toggle = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
    <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
    <div className="w-11 h-6 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-outline-variant after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
  </label>
);

const CookiesPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [prefs, setPrefs] = useState({ analiticas: true, marketing: false });
  const [guardado, setGuardado] = useState(false);
  const [secciones, setSecciones] = useState(SECCIONES_DEFAULT);

  useEffect(() => {
    contenidoService.obtener('cookies')
      .then((d) => { if (d?.secciones?.length) setSecciones(d.secciones); })
      .catch(() => {});
  }, []);

  const getSec = (id) => secciones.find((s) => s.id === id) || {};

  const togglePref = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  const guardarPrefs = () => {
    setGuardado(true);
    setTimeout(() => { setModalOpen(false); setGuardado(false); }, 1000);
  };

  const aceptarTodas = () => {
    setPrefs({ analiticas: true, marketing: true });
    setModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Hero */}
      <section className="py-20 px-4 md:px-10">
        <div className="max-w-container mx-auto text-center">
          <h1 className="font-headline text-[40px] md:text-[48px] font-bold text-primary leading-tight mb-5">
            Política de Cookies
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl mx-auto mb-10">
            En EstateElite valoramos tu privacidad. Esta política detalla cómo utilizamos las cookies para mejorar tu experiencia de búsqueda de propiedades.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="bg-primary text-white px-8 py-4 rounded-lg font-body font-bold text-label-md shadow-lg hover:bg-primary/90 transition-all active:scale-95"
          >
            Gestionar Preferencias
          </button>
        </div>
      </section>

      <main className="flex-grow pb-16 px-4 md:px-10">
        <div className="max-w-container mx-auto space-y-6">

          {/* Bento row 1: ¿Qué son las cookies? + imagen */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-xl border border-outline-variant p-10" style={SHADOW}>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-primary mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="font-headline text-[28px] md:text-[32px] font-semibold text-primary mb-4">{getSec('que-son').titulo || '¿Qué son las cookies?'}</h2>
              <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                {getSec('que-son').contenido}
              </p>
            </div>
            <div
              className="lg:col-span-4 rounded-xl overflow-hidden min-h-[220px] border border-outline-variant flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #0b1c30 0%, #213145 50%, #005049 100%)' }}
            >
              <div className="text-center p-8">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="white" strokeOpacity={0.35}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <p className="font-headline text-[14px] font-semibold" style={{ color: 'rgba(255,255,255,0.5)' }}>Privacidad y seguridad</p>
              </div>
            </div>
          </div>

          {/* Row 2: Three cookie category cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Esenciales */}
            <div className="bg-white rounded-xl border border-outline-variant p-8 transition-all duration-300 hover:-translate-y-1" style={SHADOW}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-surface-container rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider" style={{ background: '#89f5e7', color: '#00201d' }}>
                  Obligatorio
                </span>
              </div>
              <h3 className="font-headline text-[22px] font-semibold text-primary mb-3">{getSec('esenciales').titulo || 'Esenciales'}</h3>
              <p className="font-body text-body-md text-on-surface-variant mb-6">
                {getSec('esenciales').contenido}
              </p>
              <ul className="space-y-2 text-on-surface-variant text-[12px] font-medium">
                <li className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  Autenticación de sesión
                </li>
                <li className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  Configuración de seguridad
                </li>
              </ul>
            </div>

            {/* Analíticas */}
            <div className="bg-white rounded-xl border border-outline-variant p-8 transition-all duration-300 hover:-translate-y-1" style={SHADOW}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-surface-container rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <Toggle checked={prefs.analiticas} onChange={() => togglePref('analiticas')} />
              </div>
              <h3 className="font-headline text-[22px] font-semibold text-primary mb-3">{getSec('analiticas').titulo || 'Analíticas'}</h3>
              <p className="font-body text-body-md text-on-surface-variant mb-6">
                {getSec('analiticas').contenido}
              </p>
              <ul className="space-y-2 text-on-surface-variant text-[12px] font-medium">
                <li className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  Mapas de calor de clics
                </li>
                <li className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  Análisis anónimo de uso
                </li>
              </ul>
            </div>

            {/* Marketing */}
            <div className="bg-white rounded-xl border border-outline-variant p-8 transition-all duration-300 hover:-translate-y-1" style={SHADOW}>
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-surface-container rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                  </svg>
                </div>
                <Toggle checked={prefs.marketing} onChange={() => togglePref('marketing')} />
              </div>
              <h3 className="font-headline text-[22px] font-semibold text-primary mb-3">{getSec('marketing').titulo || 'Marketing'}</h3>
              <p className="font-body text-body-md text-on-surface-variant mb-6">
                {getSec('marketing').contenido}
              </p>
              <ul className="space-y-2 text-on-surface-variant text-[12px] font-medium">
                <li className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" /></svg>
                  Retargeting de propiedades
                </li>
                <li className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" /></svg>
                  Anuncios personalizados
                </li>
              </ul>
            </div>
          </div>

          {/* Row 3: Management section */}
          <div className="bg-white rounded-xl border border-outline-variant p-10" style={SHADOW}>
            <h2 className="font-headline text-[28px] md:text-[32px] font-semibold text-primary mb-6">{getSec('gestion').titulo || '¿Cómo gestionar las cookies?'}</h2>
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <p className="font-body text-body-md text-on-surface-variant mb-5">
                  {getSec('gestion').contenido || 'Puedes retirar o modificar tu consentimiento en cualquier momento usando el botón "Gestionar Preferencias".'}
                </p>
                <ul className="space-y-4">
                  {[
                    'Ver qué cookies tienes y eliminarlas de forma individual.',
                    'Bloquear cookies de terceros o de sitios específicos.',
                    'Eliminar todas las cookies al cerrar el navegador.',
                  ].map((text) => (
                    <li key={text} className="flex gap-3 font-body text-body-md text-on-surface">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                      </svg>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-surface-container rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <p className="font-body font-bold text-label-md text-primary mb-2">Nota importante</p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Ten en cuenta que si bloqueas las cookies esenciales, es posible que algunas funciones de EstateElite, como el guardado de favoritos o la comparación de propiedades, dejen de funcionar correctamente.
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(true)}
                  className="mt-6 text-primary font-body font-semibold text-label-md flex items-center gap-2 hover:underline self-start"
                >
                  Gestionar mis preferencias
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Cookie Preference Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="bg-surface w-full max-w-lg rounded-2xl shadow-2xl border border-outline-variant overflow-hidden">
            <div className="p-8 border-b border-outline-variant flex justify-between items-center">
              <h3 className="font-headline text-[22px] font-bold text-primary">Configuración de Privacidad</h3>
              <button onClick={() => setModalOpen(false)} className="text-on-surface-variant hover:text-primary transition-colors p-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-8">
              <p className="font-body text-body-md text-on-surface-variant mb-6">
                Personaliza tu experiencia seleccionando qué tipos de cookies permites que EstateElite utilice.
              </p>
              <div className="space-y-6 mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-body font-bold text-label-md text-primary">Esenciales (Necesarias)</p>
                    <p className="font-body text-[12px] text-on-surface-variant">Siempre activo por funcionamiento.</p>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-outline-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-body font-bold text-label-md text-primary">Análisis y Rendimiento</p>
                    <p className="font-body text-[12px] text-on-surface-variant">Mejora continua del servicio.</p>
                  </div>
                  <Toggle checked={prefs.analiticas} onChange={() => togglePref('analiticas')} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-body font-bold text-label-md text-primary">Publicidad Personalizada</p>
                    <p className="font-body text-[12px] text-on-surface-variant">Ofertas basadas en tus intereses.</p>
                  </div>
                  <Toggle checked={prefs.marketing} onChange={() => togglePref('marketing')} />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={guardarPrefs}
                  className="flex-1 bg-primary text-white py-3 rounded-lg font-body font-bold text-label-md hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {guardado ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Guardado
                    </>
                  ) : 'Guardar Selección'}
                </button>
                <button
                  onClick={aceptarTodas}
                  className="flex-1 border border-outline-variant text-on-surface-variant py-3 rounded-lg font-body font-semibold text-label-md hover:bg-surface-container transition-all"
                >
                  Aceptar Todas
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default CookiesPage;
