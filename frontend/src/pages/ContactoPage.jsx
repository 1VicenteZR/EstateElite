import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { contenidoService } from '../services/contenidoService';

const OAXACA = [17.073, -96.726];

const pinIcon = L.divIcon({
  html: '<div style="width:14px;height:14px;background:#9b4500;border-radius:50%;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.45);"></div>',
  className: '',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const DEFAULTS = {
  direccion: 'Oaxaca de Juárez, Oaxaca, México',
  telefono: '+52 951 000 0000',
  horario: 'Lunes - Viernes: 9:00 - 18:00',
  email1: 'contacto@estateelite.com',
  email2: 'soporte@estateelite.com',
};

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };
const inputCls = 'w-full px-4 py-3 bg-white border border-outline-variant rounded-lg font-body text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all';

const ContactItem = ({ icon, titulo, linea1, linea2 }) => (
  <div className="flex items-start gap-4">
    <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-white flex-shrink-0">
      {icon}
    </div>
    <div>
      <p className="font-body font-bold text-label-md text-primary mb-1">{titulo}</p>
      <p className="font-body text-body-md text-on-surface-variant">{linea1}</p>
      {linea2 && <p className="font-body text-[12px] text-on-surface-variant italic mt-0.5">{linea2}</p>}
    </div>
  </div>
);

const ContactoPage = () => {
  const [form, setForm] = useState({ nombre: '', email: '', asunto: '', mensaje: '' });
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [info, setInfo] = useState(DEFAULTS);

  useEffect(() => {
    contenidoService.obtener('contacto')
      .then((d) => { if (d) setInfo({ ...DEFAULTS, ...d }); })
      .catch(() => {});
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const enviar = (e) => {
    e.preventDefault();
    if (!form.nombre || !form.email || !form.mensaje) return;
    setEnviando(true);
    setTimeout(() => { setEnviando(false); setEnviado(true); }, 1200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Hero */}
      <section className="py-16 px-4 md:px-10">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="font-headline text-[40px] md:text-[48px] font-bold text-primary leading-tight mb-4">
            Contáctanos
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Estamos aquí para ayudarte a encontrar el hogar de tus sueños o gestionar tu propiedad con el prestigio y la eficiencia que te mereces.
          </p>
        </div>
      </section>

      <main className="flex-grow pb-16">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Formulario */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-xl border border-outline-variant p-8 md:p-12" style={SHADOW}>
                {enviado ? (
                  <div className="flex flex-col items-center text-center py-10 gap-5">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: '#89f5e7' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="#00201d">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="font-headline text-[24px] font-bold text-on-surface mb-2">¡Mensaje recibido!</h2>
                      <p className="font-body text-body-lg text-on-surface-variant max-w-sm">
                        Gracias por escribirnos, <strong className="text-on-surface">{form.nombre}</strong>. Te responderemos a <strong className="text-on-surface">{form.email}</strong> en menos de 24 horas.
                      </p>
                    </div>
                    <button
                      onClick={() => { setEnviado(false); setForm({ nombre: '', email: '', asunto: '', mensaje: '' }); }}
                      className="mt-2 px-6 py-3 border-2 border-primary text-primary font-body font-semibold rounded-lg hover:bg-primary/5 transition-colors"
                    >
                      Enviar otro mensaje
                    </button>
                  </div>
                ) : (
                  <form onSubmit={enviar} className="space-y-6">
                    <h2 className="font-headline text-[22px] font-semibold text-on-surface">Envíanos un mensaje</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="font-body text-label-md text-on-surface-variant">Nombre Completo</label>
                        <input type="text" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required placeholder="Tu nombre" className={inputCls} />
                      </div>
                      <div className="space-y-2">
                        <label className="font-body text-label-md text-on-surface-variant">Correo Electrónico</label>
                        <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required placeholder="tu@correo.com" className={inputCls} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="font-body text-label-md text-on-surface-variant">Asunto</label>
                      <select value={form.asunto} onChange={(e) => set('asunto', e.target.value)} className={`${inputCls} appearance-none`}>
                        <option value="">Consulta General</option>
                        <option value="compra">Comprar una Propiedad</option>
                        <option value="venta">Vender una Propiedad</option>
                        <option value="agente">Quiero ser Agente</option>
                        <option value="soporte">Soporte Técnico</option>
                        <option value="otro">Otro</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="font-body text-label-md text-on-surface-variant">Mensaje</label>
                      <textarea value={form.mensaje} onChange={(e) => set('mensaje', e.target.value)} required placeholder="¿En qué podemos ayudarte?" rows={5} className={`${inputCls} resize-y`} />
                    </div>

                    <button
                      type="submit"
                      disabled={enviando || !form.nombre || !form.email || !form.mensaje}
                      className="w-full md:w-auto px-10 py-4 bg-primary text-white font-body font-bold text-label-md rounded-lg hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {enviando ? (
                        <><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />Enviando...</>
                      ) : 'Enviar Mensaje'}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-5 space-y-6">

              {/* Info de contacto */}
              <div className="bg-surface-container-low rounded-xl border border-outline-variant p-8" style={SHADOW}>
                <h3 className="font-headline text-[22px] font-semibold text-on-surface mb-6">Información de Contacto</h3>
                <div className="space-y-8">
                  <ContactItem
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                    titulo="Nuestra Sede"
                    linea1={info.direccion}
                  />
                  <ContactItem
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>}
                    titulo="Teléfono de Soporte"
                    linea1={info.telefono}
                    linea2={info.horario}
                  />
                  <ContactItem
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
                    titulo="Email Directo"
                    linea1={info.email1}
                    linea2={info.email2}
                  />
                </div>
              </div>

              {/* Mapa real — Leaflet + OpenStreetMap */}
              <div className="rounded-xl overflow-hidden border border-outline-variant" style={{ ...SHADOW, height: '220px' }}>
                <MapContainer
                  center={OAXACA}
                  zoom={13}
                  style={{ width: '100%', height: '100%' }}
                  zoomControl={false}
                  scrollWheelZoom={false}
                  dragging={false}
                  attributionControl={false}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={OAXACA} icon={pinIcon} />
                </MapContainer>
              </div>

              {/* Preguntas frecuentes */}
              <div className="bg-surface-container rounded-xl border border-outline-variant p-6" style={SHADOW}>
                <p className="font-headline font-bold text-[16px] text-on-surface mb-4">Preguntas frecuentes</p>
                <div className="space-y-4">
                  {[
                    { q: '¿Cómo puedo publicar una propiedad?', r: 'Regístrate como agente, entra a tu panel y haz clic en "Publicar propiedad".' },
                    { q: '¿Es gratis usar EstateElite?', r: 'El registro y la búsqueda de propiedades son completamente gratuitos.' },
                    { q: '¿Cómo contacto a un agente?', r: 'Desde el detalle de cualquier propiedad o desde su perfil público.' },
                  ].map(({ q, r }) => (
                    <div key={q} className="border-b border-outline-variant/50 pb-4 last:border-0 last:pb-0">
                      <p className="font-body font-semibold text-[13px] text-on-surface mb-1">{q}</p>
                      <p className="font-body text-[12px] text-on-surface-variant">{r}</p>
                    </div>
                  ))}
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

export default ContactoPage;
