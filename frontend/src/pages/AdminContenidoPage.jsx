import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { contenidoService } from '../services/contenidoService';

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

/* ── Defaults (igual al contenido actual de cada página) ── */
const DEFAULTS = {
  terminos: {
    secciones: [
      { id: 'aceptacion', titulo: '1. Aceptación de términos', contenido: 'Al acceder y utilizar el sitio web y los servicios de EstateElite (el "Servicio"), usted acepta estar legalmente obligado por estos Términos de Servicio y por nuestra Política de Privacidad. Si no está de acuerdo con cualquier parte de estos términos, no debe utilizar el Servicio.\n\nEstateElite se reserva el derecho de modificar o reemplazar estos términos en cualquier momento. El uso continuado del sitio tras la publicación de cualquier cambio constituye la aceptación de dichos cambios.' },
      { id: 'uso', titulo: '2. Uso de la plataforma', contenido: 'EstateElite proporciona herramientas para la gestión inmobiliaria. No garantizamos que los inmuebles listados estén disponibles en el momento de la consulta, ya que la plataforma actúa como intermediario tecnológico.' },
      { id: 'propiedad', titulo: '3. Propiedad intelectual', contenido: 'Todo el contenido incluido en este sitio, como texto, gráficos, logotipos, iconos, imágenes y software, es propiedad de EstateElite o de sus proveedores de contenido y está protegido por las leyes de propiedad intelectual internacionales.' },
      { id: 'limitacion', titulo: '4. Limitación de responsabilidad', contenido: 'En ningún caso EstateElite, sus directores o empleados serán responsables de cualquier daño indirecto, incidental, especial o consecuente que surja del uso de nuestro servicio o de la imposibilidad de usarlo.' },
      { id: 'ley', titulo: '5. Ley aplicable', contenido: 'Estos términos se regirán e interpretarán de acuerdo con las leyes vigentes del país de operación principal de EstateElite, sin tener en cuenta sus disposiciones sobre conflicto de leyes.' },
    ],
  },
  privacidad: {
    secciones: [
      { id: 'introduccion', titulo: 'Introducción', contenido: 'En EstateElite, accesible desde nuestro sitio web oficial, una de nuestras principales prioridades es la privacidad de nuestros visitantes.' },
      { id: 'datos', titulo: 'Datos que Recopilamos', contenido: 'Recopilamos información que usted nos proporciona directamente (nombre, correo electrónico, teléfono) así como información automática (IP, navegador, páginas visitadas).' },
      { id: 'uso', titulo: 'Uso de la Información', contenido: 'Utilizamos la información recopilada para proporcionar, operar y mantener nuestro sitio web; mejorar, personalizar y expandir la experiencia del usuario; y desarrollar nuevos servicios y funcionalidades.' },
      { id: 'comparticion', titulo: 'Compartición de Datos', contenido: 'EstateElite mantiene una política estricta de confidencialidad. No vendemos, alquilamos ni comercializamos sus datos personales con terceros para fines publicitarios.' },
      { id: 'derechos', titulo: 'Tus Derechos', contenido: 'De acuerdo con la legislación aplicable, usted dispone de control total sobre su información personal. Puede ejercer sus derechos de acceso, rectificación, supresión y oposición en cualquier momento.' },
    ],
  },
  cookies: {
    secciones: [
      { id: 'que-son', titulo: '¿Qué son las cookies?', contenido: 'Las cookies son pequeños archivos de texto que los sitios web almacenan en tu ordenador o dispositivo móvil mientras navegas. Permiten que el sitio recuerde tus acciones y preferencias durante un periodo de tiempo.' },
      { id: 'esenciales', titulo: 'Cookies Esenciales', contenido: 'Necesarias para el funcionamiento básico del sitio. Incluyen autenticación de sesión y configuración de seguridad. No pueden desactivarse.' },
      { id: 'analiticas', titulo: 'Cookies Analíticas', contenido: 'Nos ayudan a entender cómo los visitantes interactúan con la web, recopilando información de forma anónima para mejorar nuestros servicios.' },
      { id: 'marketing', titulo: 'Cookies de Marketing', contenido: 'Utilizadas para mostrar anuncios relevantes al usuario individual. Pueden desactivarse desde el panel de preferencias.' },
      { id: 'gestion', titulo: '¿Cómo gestionar las cookies?', contenido: 'Puedes retirar o modificar tu consentimiento en cualquier momento usando el botón "Gestionar Preferencias". La mayoría de los navegadores también permiten gestionar las cookies desde su configuración.' },
    ],
  },
  nosotros: {
    stats: [
      { valor: '150+', etiqueta: 'Propiedades Premium' },
      { valor: '2.5B', etiqueta: 'En Transacciones' },
      { valor: '12', etiqueta: 'Años de Experiencia' },
    ],
    mision: 'Conectar a compradores, vendedores y agentes con las mejores propiedades del mercado, a través de una plataforma transparente, segura y de alta calidad.',
    vision: 'Ser la plataforma inmobiliaria de referencia en México, reconocida por su excelencia en servicio, integridad en cada transacción y compromiso con el bienestar de nuestros clientes.',
  },
  contacto: {
    direccion: 'Oaxaca de Juárez, Oaxaca, México',
    telefono: '+52 951 000 0000',
    horario: 'Lunes - Viernes: 9:00 - 18:00',
    email1: 'contacto@estateelite.com',
    email2: 'soporte@estateelite.com',
  },
};

const TABS = [
  { key: 'contacto',  label: 'Contáctanos' },
  { key: 'nosotros',  label: 'Sobre Nosotros' },
  { key: 'terminos',  label: 'Términos de Servicio' },
  { key: 'privacidad', label: 'Política de Privacidad' },
  { key: 'cookies',   label: 'Política de Cookies' },
];

const inputCls = 'w-full px-3 py-2 border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all';
const labelCls = 'block text-[12px] font-semibold text-on-surface-variant uppercase tracking-widest mb-1';

/* ─── Editores por tab ─── */

const EditorContacto = ({ datos, onChange }) => (
  <div className="space-y-5">
    {[
      { key: 'direccion', label: 'Dirección' },
      { key: 'telefono',  label: 'Teléfono' },
      { key: 'horario',   label: 'Horario de atención' },
      { key: 'email1',    label: 'Email principal' },
      { key: 'email2',    label: 'Email de soporte' },
    ].map(({ key, label }) => (
      <div key={key}>
        <label className={labelCls}>{label}</label>
        <input
          type="text"
          value={datos[key] || ''}
          onChange={(e) => onChange({ ...datos, [key]: e.target.value })}
          className={inputCls}
        />
      </div>
    ))}
  </div>
);

const EditorNosotros = ({ datos, onChange }) => (
  <div className="space-y-8">
    <div>
      <h3 className="font-headline font-semibold text-[16px] text-on-surface mb-3">Estadísticas</h3>
      <div className="grid grid-cols-3 gap-4">
        {(datos.stats || []).map((stat, i) => (
          <div key={i} className="space-y-2">
            <div>
              <label className={labelCls}>Valor</label>
              <input
                type="text"
                value={stat.valor}
                onChange={(e) => {
                  const stats = [...datos.stats];
                  stats[i] = { ...stats[i], valor: e.target.value };
                  onChange({ ...datos, stats });
                }}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Etiqueta</label>
              <input
                type="text"
                value={stat.etiqueta}
                onChange={(e) => {
                  const stats = [...datos.stats];
                  stats[i] = { ...stats[i], etiqueta: e.target.value };
                  onChange({ ...datos, stats });
                }}
                className={inputCls}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
    <div>
      <label className={labelCls}>Misión</label>
      <textarea
        rows={4}
        value={datos.mision || ''}
        onChange={(e) => onChange({ ...datos, mision: e.target.value })}
        className={`${inputCls} resize-y`}
      />
    </div>
    <div>
      <label className={labelCls}>Visión</label>
      <textarea
        rows={4}
        value={datos.vision || ''}
        onChange={(e) => onChange({ ...datos, vision: e.target.value })}
        className={`${inputCls} resize-y`}
      />
    </div>
  </div>
);

const EditorSecciones = ({ datos, onChange }) => (
  <div className="space-y-8">
    {(datos.secciones || []).map((sec, i) => (
      <div key={sec.id} className="border border-outline-variant rounded-xl p-5 bg-surface-container-low">
        <div className="mb-3">
          <label className={labelCls}>Título de la sección</label>
          <input
            type="text"
            value={sec.titulo}
            onChange={(e) => {
              const secciones = [...datos.secciones];
              secciones[i] = { ...secciones[i], titulo: e.target.value };
              onChange({ ...datos, secciones });
            }}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Contenido</label>
          <textarea
            rows={5}
            value={sec.contenido}
            onChange={(e) => {
              const secciones = [...datos.secciones];
              secciones[i] = { ...secciones[i], contenido: e.target.value };
              onChange({ ...datos, secciones });
            }}
            className={`${inputCls} resize-y`}
          />
        </div>
      </div>
    ))}
  </div>
);

/* ─── Página principal ─── */
const AdminContenidoPage = () => {
  const [tabActiva, setTabActiva] = useState('contacto');
  const [datos, setDatos] = useState({});
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [toast, setToast] = useState('');

  const mostrarToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    if (datos[tabActiva] !== undefined) return;
    setCargando(true);
    contenidoService.obtener(tabActiva)
      .then((d) => {
        setDatos((prev) => ({ ...prev, [tabActiva]: d || DEFAULTS[tabActiva] }));
      })
      .catch(() => {
        setDatos((prev) => ({ ...prev, [tabActiva]: DEFAULTS[tabActiva] }));
      })
      .finally(() => setCargando(false));
  }, [tabActiva]);

  const handleChange = (nuevos) => {
    setDatos((prev) => ({ ...prev, [tabActiva]: nuevos }));
  };

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      await contenidoService.guardar(tabActiva, datos[tabActiva]);
      mostrarToast('Contenido guardado correctamente');
    } catch {
      mostrarToast('Error al guardar. Inténtalo de nuevo.');
    } finally { setGuardando(false); }
  };

  const handleRestaurar = () => {
    setDatos((prev) => ({ ...prev, [tabActiva]: DEFAULTS[tabActiva] }));
    mostrarToast('Contenido restaurado a valores por defecto (no guardado aún)');
  };

  const datoActual = datos[tabActiva] || DEFAULTS[tabActiva];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-xl text-[14px] font-semibold shadow-lg bg-on-surface text-white">
          {toast}
        </div>
      )}

      <main className="flex-grow py-12 px-4 md:px-10">
        <div className="max-w-5xl mx-auto">

          {/* Cabecera */}
          <div className="mb-8">
            <div className="flex items-center gap-2 text-on-surface-variant font-body text-label-sm mb-3">
              <Link to="/admin/dashboard" className="hover:text-primary transition-colors">Panel de control</Link>
              <span>·</span>
              <span>Contenido de páginas</span>
            </div>
            <h1 className="font-headline text-[36px] font-bold text-primary leading-tight mb-2">
              Contenido de páginas
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Edita el contenido de las páginas informativas del sitio. Los cambios se reflejan inmediatamente.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">

            {/* Sidebar de tabs */}
            <aside className="lg:w-56 flex-shrink-0">
              <div className="bg-white rounded-xl border border-outline-variant overflow-hidden" style={SHADOW}>
                {TABS.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setTabActiva(key)}
                    className={`w-full text-left px-5 py-4 font-body text-[14px] border-b border-outline-variant last:border-0 transition-all ${
                      tabActiva === key
                        ? 'bg-primary text-white font-semibold'
                        : 'text-on-surface hover:bg-surface-container transition-colors'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4 p-4 bg-surface-container rounded-xl border border-outline-variant text-[12px] text-on-surface-variant">
                <p className="font-semibold mb-1">¿Cómo funciona?</p>
                <p>Selecciona una página, edita los campos y guarda. Los cambios son visibles para todos los visitantes al instante.</p>
              </div>
            </aside>

            {/* Editor */}
            <div className="flex-1 bg-white rounded-xl border border-outline-variant p-8" style={SHADOW}>

              <div className="flex justify-between items-center mb-6 pb-6 border-b border-outline-variant">
                <h2 className="font-headline text-[22px] font-bold text-on-surface">
                  {TABS.find((t) => t.key === tabActiva)?.label}
                </h2>
                <div className="flex gap-3">
                  <button
                    onClick={handleRestaurar}
                    className="px-4 py-2 border border-outline-variant text-on-surface-variant font-body text-[13px] font-semibold rounded-lg hover:bg-surface-container transition-all"
                  >
                    Restaurar defecto
                  </button>
                  <button
                    onClick={handleGuardar}
                    disabled={guardando || cargando}
                    className="px-6 py-2 bg-primary text-white font-body text-[13px] font-semibold rounded-lg hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                  >
                    {guardando ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Guardando...
                      </>
                    ) : 'Guardar cambios'}
                  </button>
                </div>
              </div>

              {cargando ? (
                <div className="flex items-center justify-center py-20">
                  <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : (
                <>
                  {tabActiva === 'contacto'  && <EditorContacto  datos={datoActual} onChange={handleChange} />}
                  {tabActiva === 'nosotros'  && <EditorNosotros  datos={datoActual} onChange={handleChange} />}
                  {(tabActiva === 'terminos' || tabActiva === 'privacidad' || tabActiva === 'cookies') && (
                    <EditorSecciones datos={datoActual} onChange={handleChange} />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminContenidoPage;
