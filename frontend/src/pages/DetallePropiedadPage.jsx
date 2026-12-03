import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { propiedadesService } from '../services/propiedadesService';
import { favoritosService } from '../services/favoritosService';
import { mensajesService } from '../services/mensajesService';
import { visitasService } from '../services/visitasService';
import { useAuth } from '../context/AuthContext';
import BotonFavorito from '../components/ui/BotonFavorito';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import imgUrl from '../utils/imgUrl';
import { formatPrecio } from '../utils/formato';

// Fix para el ícono de Leaflet en Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const makePin = (color, size) => L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${Math.round(size * 1.4)}" viewBox="0 0 30 42">
    <path d="M15 1C8.1 1 2.5 6.6 2.5 13.5C2.5 22.8 15 41 15 41C15 41 27.5 22.8 27.5 13.5C27.5 6.6 21.9 1 15 1Z" fill="${color}" stroke="white" stroke-width="2.5"/>
    <circle cx="15" cy="13.5" r="5.5" fill="white" opacity="0.95"/>
  </svg>`,
  className: '',
  iconSize:   [size, Math.round(size * 1.4)],
  iconAnchor: [size / 2, Math.round(size * 1.4)],
  popupAnchor:[0, -Math.round(size * 1.4) + 4],
});

const iconPrincipal = makePin('#00656a', 38);
const iconCercana   = makePin('#9a3412', 28);

const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng]); }, [lat, lng, map]);
  return null;
};

const TIPO_LABEL = { casa: 'Casa', departamento: 'Departamento', terreno: 'Terreno', local: 'Local' };
const OP_LABEL   = { venta: 'En Venta', renta: 'En Renta' };
const ESTADO_LABEL = { en_proceso: 'En proceso', vendida: 'Vendida', reservada: 'Reservada' };
const ESTADO_STYLE = {
  en_proceso: { backgroundColor: '#fff3cd', color: '#856404' },
  vendida:    { backgroundColor: '#f8d7da', color: '#721c24' },
  reservada:  { backgroundColor: '#cce5ff', color: '#004085' },
};
const ETIQUETA_LABEL = {
  portada: 'Portada', sala: 'Sala', cocina: 'Cocina', recamara: 'Recámara',
  bano: 'Baño', jardin: 'Jardín', exterior: 'Exterior', otro: 'Otro',
};

const Toast = ({ mensaje, onClose }) => (
  <div className="fixed bottom-6 right-6 z-50 bg-primary text-white px-6 py-4 rounded-lg shadow-card-hover flex items-center gap-3 animate-fade-in">
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-teal-fixed flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
    <span className="font-body text-body-md">{mensaje}</span>
    <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">✕</button>
  </div>
);

const DetallePropiedadPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { autenticado, usuario } = useAuth();

  const [propiedad, setPropiedad] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [imagenActiva, setImagenActiva] = useState(0);
  const [toast, setToast] = useState('');
  const [esFavorito, setEsFavorito] = useState(false);

  // Mapa
  const [radioKm, setRadioKm] = useState(5);
  const [cercanas, setCercanas] = useState([]);

  // Modal contactar agente
  const [modalContacto, setModalContacto] = useState(false);
  const [mensajeTexto, setMensajeTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Formulario de contacto (para no autenticados — solo visual)
  const [form, setForm] = useState({ nombre: '', telefono: '', mensaje: '' });

  // Similares
  const [similares, setSimilares] = useState([]);

  // Solicitud de visita
  const [modalVisita, setModalVisita] = useState(false);
  const [formVisita, setFormVisita] = useState({ fecha: '', hora: '', notas: '' });
  const [enviandoVisita, setEnviandoVisita] = useState(false);

  // Calculadora de hipoteca
  const [calc, setCalc] = useState({ enganche: '', plazo: 20, tasa: 10.5 });
  const calcPago = (() => {
    if (!propiedad) return null;
    const total = parseFloat(propiedad.precio);
    const eng = parseFloat(calc.enganche) || total * 0.2;
    const principal = total - eng;
    if (principal <= 0) return null;
    const r = (calc.tasa / 100) / 12;
    const n = calc.plazo * 12;
    if (r === 0) return principal / n;
    return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  })();

  useEffect(() => {
    const cargar = async () => {
      try {
        const data = await propiedadesService.obtener(id);
        setPropiedad(data.propiedad);
        setForm((f) => ({ ...f, mensaje: `Hola, me interesa la propiedad "${data.propiedad.titulo}"...` }));
        if (autenticado) {
          favoritosService.listarIds()
            .then((d) => setEsFavorito(d.ids.includes(id)))
            .catch(() => {});
        }

        // Guardar en historial localStorage
        try {
          const prev = JSON.parse(localStorage.getItem('ee_historial') || '[]');
          const nuevo = [data.propiedad.id, ...prev.filter((x) => x !== data.propiedad.id)].slice(0, 20);
          localStorage.setItem('ee_historial', JSON.stringify(nuevo));
        } catch {}

        // Cargar similares
        propiedadesService.similares(data.propiedad.id)
          .then((d) => setSimilares(d.propiedades || []))
          .catch(() => {});
      } catch {
        setError(true);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [id]);

  useEffect(() => {
    if (propiedad) {
      setMensajeTexto(`Hola, me interesa la propiedad "${propiedad.titulo}"...`);
      setForm((f) => ({ ...f, mensaje: `Hola, me interesa la propiedad "${propiedad.titulo}"...` }));
    }
  }, [propiedad]);

  const cargarCercanas = useCallback(async (prop, radio) => {
    if (!prop?.latitud || !prop?.longitud) return;
    try {
      const data = await propiedadesService.cercanas(prop.latitud, prop.longitud, radio, prop.id);
      setCercanas(data.propiedades || []);
    } catch {
      setCercanas([]);
    }
  }, []);

  useEffect(() => {
    if (propiedad) cargarCercanas(propiedad, radioKm);
  }, [propiedad, radioKm, cargarCercanas]);

  const enviarContacto = async () => {
    const txt = mensajeTexto.trim();
    if (!txt || !propiedad) return;
    setEnviando(true);
    try {
      await mensajesService.iniciar(propiedad.id, txt);
      setModalContacto(false);
      setToast('¡Mensaje enviado! El agente se pondrá en contacto contigo pronto.');
      setTimeout(() => setToast(''), 5000);
    } catch {
      setToast('Error al enviar el mensaje. Intenta de nuevo.');
      setTimeout(() => setToast(''), 4000);
    } finally {
      setEnviando(false);
    }
  };

  const enviarMensaje = (e) => {
    e.preventDefault();
    if (!form.nombre || !form.telefono) return;
    setEnviando(true);
    setTimeout(() => {
      setEnviando(false);
      setToast('¡Mensaje enviado! El agente se pondrá en contacto contigo pronto.');
      setTimeout(() => setToast(''), 5000);
    }, 1000);
  };

  const compartir = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setToast('Enlace copiado al portapapeles');
      setTimeout(() => setToast(''), 3000);
    } catch {
      setToast('No se pudo copiar el enlace');
      setTimeout(() => setToast(''), 3000);
    }
  };

  const abrirWhatsApp = () => {
    const texto = encodeURIComponent(`¡Mira esta propiedad en EstateElite!\n${propiedad.titulo}\n${window.location.href}`);
    window.open(`https://wa.me/?text=${texto}`, '_blank');
  };

  const solicitarVisita = async (e) => {
    e.preventDefault();
    if (!formVisita.fecha || !formVisita.hora) return;
    setEnviandoVisita(true);
    try {
      await visitasService.solicitar({ propiedad_id: propiedad.id, ...formVisita });
      setModalVisita(false);
      setFormVisita({ fecha: '', hora: '', notas: '' });
      setToast('¡Visita solicitada! El agente la confirmará pronto.');
      setTimeout(() => setToast(''), 5000);
    } catch {
      setToast('Error al solicitar la visita. Intenta de nuevo.');
      setTimeout(() => setToast(''), 4000);
    } finally {
      setEnviandoVisita(false);
    }
  };

  // --- Estados de carga / error ---
  if (cargando) return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <div className="flex-grow flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
      <Footer />
    </div>
  );

  if (error || !propiedad) return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <div className="flex-grow flex flex-col items-center justify-center gap-4 px-4">
        <h2 className="font-headline text-headline-md text-on-surface">Propiedad no encontrada</h2>
        <button onClick={() => navigate('/propiedades')} className="bg-primary text-white font-body font-semibold text-label-md px-6 py-3 rounded-lg hover:bg-primary-container transition-colors">
          Volver al listado
        </button>
      </div>
      <Footer />
    </div>
  );

  const imagenes = propiedad.imagenes || [];
  const imagenHero = imgUrl(imagenes[imagenActiva]?.url);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="max-w-container mx-auto px-4 md:px-10 py-8 md:py-12 w-full">

        {/* Volver al listado */}
        <button
          onClick={() => navigate('/propiedades')}
          className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-6 font-body font-semibold text-label-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver al listado
        </button>

        {/* ── Galería ── */}
        <section className="mb-12">
          {/* Hero */}
          <div className="w-full aspect-[16/9] md:aspect-[21/9] rounded-xl overflow-hidden mb-4 relative shadow-card bg-surface-dim">
            {imagenHero ? (
              <img src={imagenHero} alt={propiedad.titulo} className="w-full h-full object-cover transition-opacity duration-300" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-outline-variant">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                </svg>
              </div>
            )}
            {/* Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="bg-teal-fixed text-teal-on-fixed font-body font-semibold text-label-sm px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                {OP_LABEL[propiedad.operacion]}
              </span>
              <span className="bg-white/90 backdrop-blur text-primary font-body font-semibold text-label-sm px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm border border-outline-variant/30">
                {TIPO_LABEL[propiedad.tipo]}
              </span>
            </div>
          </div>

          {/* Miniaturas */}
          {imagenes.length > 1 && (
            <div className="grid grid-cols-4 md:grid-cols-5 gap-3">
              {imagenes.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setImagenActiva(i)}
                  className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                    i === imagenActiva
                      ? 'border-primary opacity-100'
                      : 'border-transparent opacity-70 hover:opacity-100 hover:border-outline-variant'
                  }`}
                >
                  <img src={imgUrl(img.url)} alt={`Vista ${i + 1}`} className="w-full h-full object-cover" />
                  {img.etiqueta && (
                    <span className="absolute bottom-0 inset-x-0 bg-primary/70 text-white font-body text-[10px] font-semibold text-center py-0.5 truncate">
                      {ETIQUETA_LABEL[img.etiqueta] || img.etiqueta}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* ── Layout 2/3 + 1/3 ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-12">

          {/* Columna izquierda */}
          <div className="lg:col-span-2 space-y-10">

            {/* Header: título + precio */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 border-b border-outline-variant pb-6">
              <div>
                <h1 className="font-headline text-headline-xl text-on-surface mb-2 leading-tight">{propiedad.titulo}</h1>
                <p className="text-on-surface-variant font-body text-body-md flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-2.079 3.698-5.142 3.698-9.249a8.25 8.25 0 10-16.5 0c0 4.107 1.754 7.17 3.698 9.249a19.58 19.58 0 002.683 2.282 16.975 16.975 0 001.144.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                  {[propiedad.colonia, propiedad.ciudad].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="text-left md:text-right flex flex-col items-start md:items-end gap-2">
                <p className="font-headline text-headline-lg text-teal">{formatPrecio(propiedad.precio, propiedad.operacion)}</p>
                <div className="flex items-center gap-2 flex-wrap justify-start md:justify-end">
                  <span className="bg-primary/5 text-primary font-body font-semibold text-label-sm px-3 py-1 rounded-full">
                    {OP_LABEL[propiedad.operacion]}
                  </span>
                  {propiedad.estado && propiedad.estado !== 'disponible' && ESTADO_STYLE[propiedad.estado] && (
                    <span className="font-body font-semibold text-label-sm px-3 py-1 rounded-full" style={ESTADO_STYLE[propiedad.estado]}>
                      {ESTADO_LABEL[propiedad.estado]}
                    </span>
                  )}
                  {/* Botón compartir */}
                  <button
                    onClick={compartir}
                    title="Copiar enlace"
                    className="w-9 h-9 rounded-full border border-outline-variant bg-white hover:border-primary hover:text-primary text-on-surface-variant shadow-sm flex items-center justify-center transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                  </button>
                  {/* WhatsApp */}
                  <button
                    onClick={abrirWhatsApp}
                    title="Compartir por WhatsApp"
                    className="w-9 h-9 rounded-full border border-outline-variant bg-white hover:border-green-500 hover:text-green-600 text-on-surface-variant shadow-sm flex items-center justify-center transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </button>
                  <BotonFavorito
                    propiedadId={propiedad.id}
                    inicial={esFavorito}
                    className="w-9 h-9 rounded-full border border-outline-variant bg-white hover:border-red-400 hover:text-red-500 text-on-surface-variant shadow-sm"
                  />
                </div>
              </div>
            </div>

            {/* Características */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {propiedad.metros_cuadrados && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-low border border-outline-variant/30">
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-body text-label-sm text-on-surface-variant">Construcción</p>
                    <p className="font-headline text-headline-md text-primary">{propiedad.metros_cuadrados} m²</p>
                  </div>
                </div>
              )}
              {propiedad.recamaras > 0 && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-low border border-outline-variant/30">
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-body text-label-sm text-on-surface-variant">Recámaras</p>
                    <p className="font-headline text-headline-md text-primary">{propiedad.recamaras}</p>
                  </div>
                </div>
              )}
              {propiedad.banos > 0 && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-low border border-outline-variant/30">
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.5 12h15m-15 0a7.5 7.5 0 1015 0m-15 0a7.5 7.5 0 0115 0M4.5 12V6.75A2.25 2.25 0 016.75 4.5h.75" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-body text-label-sm text-on-surface-variant">Baños</p>
                    <p className="font-headline text-headline-md text-primary">{propiedad.banos}</p>
                  </div>
                </div>
              )}
              {propiedad.estacionamientos > 0 && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-low border border-outline-variant/30">
                  <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-body text-label-sm text-on-surface-variant">Estacionamiento</p>
                    <p className="font-headline text-headline-md text-primary">{propiedad.estacionamientos}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Descripción */}
            {propiedad.descripcion && (
              <div className="space-y-4">
                <h2 className="font-headline text-headline-md text-on-surface">Descripción de la Propiedad</h2>
                <p className="font-body text-body-lg text-on-surface-variant leading-relaxed whitespace-pre-line">
                  {propiedad.descripcion}
                </p>
              </div>
            )}

            {/* Calculadora de hipoteca */}
            {propiedad.operacion !== 'renta' && (
              <div className="space-y-4 pt-6 border-t border-outline-variant">
                <h2 className="font-headline text-headline-md text-on-surface">Calculadora de hipoteca</h2>
                <div className="bg-surface-low rounded-xl p-5 border border-outline-variant/50 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Enganche (MXN)</label>
                      <input
                        type="number"
                        value={calc.enganche}
                        onChange={(e) => setCalc((c) => ({ ...c, enganche: e.target.value }))}
                        placeholder={`${(parseFloat(propiedad.precio) * 0.2).toLocaleString('es-MX', { maximumFractionDigits: 0 })} (20%)`}
                        className="px-3 py-2 rounded-lg border border-outline-variant bg-white font-body text-body-md text-on-surface outline-none focus:border-primary transition-all"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Plazo (años)</label>
                      <select
                        value={calc.plazo}
                        onChange={(e) => setCalc((c) => ({ ...c, plazo: Number(e.target.value) }))}
                        className="px-3 py-2 rounded-lg border border-outline-variant bg-white font-body text-body-md text-on-surface outline-none focus:border-primary transition-all appearance-none"
                      >
                        {[5, 10, 15, 20, 25, 30].map((y) => <option key={y} value={y}>{y} años</option>)}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Tasa anual (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="30"
                        value={calc.tasa}
                        onChange={(e) => setCalc((c) => ({ ...c, tasa: Number(e.target.value) }))}
                        className="px-3 py-2 rounded-lg border border-outline-variant bg-white font-body text-body-md text-on-surface outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                  {calcPago && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-3 border-t border-outline-variant/50">
                      <div>
                        <p className="font-body text-[11px] text-on-surface-variant uppercase tracking-widest">Pago mensual estimado</p>
                        <p className="font-headline text-headline-lg text-teal font-bold">
                          {calcPago.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })}
                        </p>
                      </div>
                      <div className="text-on-surface-variant font-body text-[12px] leading-relaxed">
                        <p>Capital financiado: {(parseFloat(propiedad.precio) - (parseFloat(calc.enganche) || parseFloat(propiedad.precio) * 0.2)).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })}</p>
                        <p className="text-[11px] italic mt-0.5">* Cálculo orientativo. Consulta a tu banco.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Ubicación */}
            <div className="space-y-4 pt-6 border-t border-outline-variant">
              <h2 className="font-headline text-headline-md text-on-surface">Ubicación</h2>
              <p className="text-on-surface-variant font-body text-body-md">
                {[propiedad.direccion, propiedad.colonia, propiedad.ciudad].filter(Boolean).join(', ')}
              </p>

              {propiedad.latitud && propiedad.longitud ? (
                <>
                  {/* Control de radio */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-body text-label-sm text-on-surface-variant font-semibold uppercase tracking-widest">Radio de búsqueda:</span>
                    {[1, 3, 5, 10].map((km) => (
                      <button
                        key={km}
                        onClick={() => setRadioKm(km)}
                        className={`font-body text-label-sm font-semibold px-3 py-1 rounded-full border transition-all ${
                          radioKm === km
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary'
                        }`}
                      >
                        {km} km
                      </button>
                    ))}
                  </div>

                  {/* Mapa Leaflet — isolation:isolate evita que Leaflet suba sobre el Navbar */}
                  <div className="w-full h-80 rounded-xl overflow-hidden border border-outline-variant shadow-card" style={{ isolation: 'isolate' }}>
                    <MapContainer
                      center={[parseFloat(propiedad.latitud), parseFloat(propiedad.longitud)]}
                      zoom={14}
                      style={{ width: '100%', height: '100%' }}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <RecenterMap lat={parseFloat(propiedad.latitud)} lng={parseFloat(propiedad.longitud)} />

                      {/* Círculo de radio */}
                      <Circle
                        center={[parseFloat(propiedad.latitud), parseFloat(propiedad.longitud)]}
                        radius={radioKm * 1000}
                        pathOptions={{ color: '#00656a', fillColor: '#00656a', fillOpacity: 0.08, weight: 1.5 }}
                      />

                      {/* Pin propiedad actual */}
                      <Marker
                        position={[parseFloat(propiedad.latitud), parseFloat(propiedad.longitud)]}
                        icon={iconPrincipal}
                      >
                        <Popup>
                          <div style={{ minWidth: 140 }}>
                            <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>{propiedad.titulo}</p>
                            <p style={{ fontSize: 11, color: '#666' }}>{[propiedad.colonia, propiedad.ciudad].filter(Boolean).join(', ')}</p>
                            <p style={{ fontSize: 11, fontWeight: 600, color: '#00656a', marginTop: 4 }}>📍 Propiedad actual</p>
                          </div>
                        </Popup>
                      </Marker>

                      {/* Pins propiedades cercanas — click navega al detalle */}
                      {cercanas.map((c) => (
                        <Marker
                          key={c.id}
                          position={[parseFloat(c.latitud), parseFloat(c.longitud)]}
                          icon={iconCercana}
                          eventHandlers={{ click: () => navigate(`/propiedades/${c.id}`) }}
                        >
                          <Popup>
                            <div style={{ minWidth: 140 }}>
                              <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>{c.titulo}</p>
                              <p style={{ fontSize: 11, color: '#666' }}>{Number(c.distancia_km).toFixed(1)} km de distancia</p>
                              <p style={{ fontSize: 11, color: '#9a3412', marginTop: 4 }}>Haz clic para ver detalles →</p>
                            </div>
                          </Popup>
                        </Marker>
                      ))}
                    </MapContainer>
                  </div>

                  {/* Tarjetas de propiedades cercanas */}
                  {cercanas.length > 0 && (
                    <div className="pt-2">
                      <p className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest mb-3">
                        {cercanas.length} propiedad{cercanas.length !== 1 ? 'es' : ''} a menos de {radioKm} km
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {cercanas.map((c) => (
                          <button
                            key={c.id}
                            onClick={() => navigate(`/propiedades/${c.id}`)}
                            className="text-left rounded-xl border border-outline-variant bg-white hover:shadow-card-hover hover:border-primary/30 transition-all overflow-hidden group"
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-surface-container">
                              {c.imagenes?.[0]?.url ? (
                                <img
                                  src={imgUrl(c.imagenes[0].url)}
                                  alt={c.titulo}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-outline-variant">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div className="p-3">
                              <p className="font-body font-semibold text-label-md text-on-surface line-clamp-2 leading-snug">{c.titulo}</p>
                              <p className="font-body text-[11px] text-on-surface-variant mt-1">{[c.colonia, c.ciudad].filter(Boolean).join(', ')}</p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="font-body font-bold text-label-sm text-teal">
                                  {Number(c.precio).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 })}
                                </span>
                                <span className="font-body text-[10px] text-outline">
                                  a {Number(c.distancia_km).toFixed(1)} km
                                </span>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-40 bg-surface-low rounded-xl border border-outline-variant flex items-center justify-center">
                  <p className="text-on-surface-variant font-body text-body-md">Sin coordenadas disponibles</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Sidebar: Contactar agente ── */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 bg-white rounded-xl border border-outline-variant p-6 shadow-card">
              <h3 className="font-headline text-headline-md text-on-surface mb-6">Contactar Agente</h3>

              {/* Info agente */}
              {propiedad.agente && (
                <a href={`/agentes/${propiedad.agente.id}`} className="flex items-center gap-4 mb-6 group">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-surface-high flex-shrink-0 bg-primary-container">
                    {propiedad.agente.avatar ? (
                      <img src={imgUrl(propiedad.agente.avatar)} alt={propiedad.agente.nombre} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white font-headline font-bold text-lg">
                        {propiedad.agente.nombre?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-headline text-[18px] font-semibold text-on-surface group-hover:text-primary transition-colors">{propiedad.agente.nombre}</p>
                    <p className="text-on-surface-variant font-body text-body-md text-sm">Ver perfil del agente →</p>
                  </div>
                </a>
              )}

              {/* Datos de contacto */}
              <div className="space-y-3 mb-6">
                {propiedad.agente?.telefono && (
                  <div className="flex items-center gap-3 text-on-surface">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-on-surface-variant flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="font-body text-body-md">{propiedad.agente.telefono}</span>
                  </div>
                )}
                {propiedad.agente?.email && (
                  <div className="flex items-center gap-3 text-on-surface">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-on-surface-variant flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="font-body text-body-md truncate">{propiedad.agente.email}</span>
                  </div>
                )}
              </div>

              {/* Botón o formulario según rol */}
              {autenticado && usuario?.rol === 'comprador' ? (
                <div className="space-y-3">
                  <button
                    onClick={() => setModalContacto(true)}
                    className="w-full h-12 bg-primary text-white font-body font-semibold text-label-md rounded-lg hover:bg-primary-container transition-colors"
                  >
                    Enviar mensaje
                  </button>
                  <button
                    onClick={() => setModalVisita(true)}
                    className="w-full h-12 border-2 border-primary text-primary font-body font-semibold text-label-md rounded-lg hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Solicitar visita
                  </button>
                </div>
              ) : autenticado ? (
                <p className="font-body text-body-md text-on-surface-variant text-center py-2">
                  Solo los compradores pueden enviar mensajes.
                </p>
              ) : (
                <form onSubmit={enviarMensaje} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    required
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface font-body text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:shadow-input transition-all"
                  />
                  <input
                    type="tel"
                    placeholder="Tu teléfono"
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    required
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant bg-surface font-body text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:shadow-input transition-all"
                  />
                  <textarea
                    placeholder="Escribe tu mensaje..."
                    value={form.mensaje}
                    onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface font-body text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:shadow-input transition-all resize-none"
                  />
                  <button
                    type="submit"
                    disabled={enviando}
                    className="w-full h-12 bg-primary text-white font-body font-semibold text-label-md rounded-lg hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {enviando ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Enviando...
                      </span>
                    ) : 'Enviar mensaje'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* ── Propiedades similares ── */}
        {similares.length > 0 && (
          <div className="mt-12 pt-10 border-t border-outline-variant">
            <h2 className="font-headline text-headline-md text-on-surface mb-6">Propiedades similares</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similares.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate(`/propiedades/${s.id}`)}
                  className="text-left bg-white rounded-xl border border-outline-variant overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-surface-dim">
                    {s.imagenes?.[0]?.url ? (
                      <img src={imgUrl(s.imagenes[0].url)} alt={s.titulo} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline-variant">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-headline text-headline-md text-teal font-bold mb-1">
                      {Number(s.precio).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 })}
                      {s.operacion === 'renta' && <span className="text-[12px] font-normal"> / mes</span>}
                    </p>
                    <p className="font-headline font-semibold text-[16px] text-on-surface line-clamp-1 mb-1">{s.titulo}</p>
                    <p className="font-body text-[12px] text-on-surface-variant">{[s.colonia, s.ciudad].filter(Boolean).join(', ')}</p>
                    {s.agente?.nombre && (
                      <p className="font-body text-[11px] text-outline mt-1">{s.agente.nombre}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />

      {toast && <Toast mensaje={toast} onClose={() => setToast('')} />}

      {/* Modal contactar agente (compradores autenticados) */}
      {modalContacto && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-on-background/60 backdrop-blur-sm"
            onClick={() => setModalContacto(false)}
          />
          <div className="relative bg-white w-full max-w-md rounded-xl shadow-card-hover overflow-hidden z-10">
            <div className="p-6">
              {/* Cabecera modal */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">Contactar al agente</h2>
                  <p className="font-body text-label-sm text-on-surface-variant mt-1">
                    Propiedad: {propiedad.titulo}
                  </p>
                </div>
                <button
                  onClick={() => setModalContacto(false)}
                  className="text-on-surface-variant hover:text-primary transition-colors p-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Info agente en modal */}
              {propiedad.agente && (
                <div className="flex items-center gap-4 mb-6 p-4 bg-surface-low rounded-lg">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-surface-high flex-shrink-0 bg-primary-container">
                    {propiedad.agente.avatar ? (
                      <img src={imgUrl(propiedad.agente.avatar)} alt={propiedad.agente.nombre} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white font-headline font-bold text-lg">
                        {propiedad.agente.nombre?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-headline font-semibold text-on-surface">{propiedad.agente.nombre}</p>
                    <p className="font-body text-body-md text-on-surface-variant text-sm">Asesor Inmobiliario</p>
                  </div>
                </div>
              )}

              {/* Textarea */}
              <textarea
                value={mensajeTexto}
                onChange={(e) => setMensajeTexto(e.target.value)}
                rows={5}
                placeholder="Escribe tu mensaje aquí..."
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface font-body text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:shadow-input transition-all resize-none mb-4"
              />

              <button
                onClick={enviarContacto}
                disabled={enviando || !mensajeTexto.trim()}
                className="w-full h-12 bg-primary text-white font-body font-semibold text-label-md rounded-lg hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {enviando ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Enviando...
                  </span>
                ) : 'Enviar primer mensaje'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal solicitar visita */}
      {modalVisita && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-on-background/60 backdrop-blur-sm" onClick={() => setModalVisita(false)} />
          <div className="relative bg-white w-full max-w-sm rounded-xl shadow-card-hover z-10 p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Solicitar visita</h2>
                <p className="font-body text-label-sm text-on-surface-variant mt-1 line-clamp-1">{propiedad.titulo}</p>
              </div>
              <button onClick={() => setModalVisita(false)} className="text-on-surface-variant hover:text-primary p-1 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={solicitarVisita} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Fecha</label>
                <input
                  type="date"
                  value={formVisita.fecha}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setFormVisita((f) => ({ ...f, fecha: e.target.value }))}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface font-body text-body-md text-on-surface outline-none focus:border-primary transition-all"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Hora</label>
                <select
                  value={formVisita.hora}
                  onChange={(e) => setFormVisita((f) => ({ ...f, hora: e.target.value }))}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-white font-body text-body-md text-on-surface outline-none focus:border-primary transition-all appearance-none"
                >
                  <option value="">Selecciona hora</option>
                  {['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'].map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Notas (opcional)</label>
                <textarea
                  value={formVisita.notas}
                  onChange={(e) => setFormVisita((f) => ({ ...f, notas: e.target.value }))}
                  placeholder="¿Algo que el agente deba saber?"
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface font-body text-body-md text-on-surface outline-none focus:border-primary transition-all resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={enviandoVisita || !formVisita.fecha || !formVisita.hora}
                className="w-full h-12 bg-primary text-white font-body font-semibold text-label-md rounded-lg hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {enviandoVisita ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Enviando...
                  </span>
                ) : 'Confirmar solicitud'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetallePropiedadPage;
