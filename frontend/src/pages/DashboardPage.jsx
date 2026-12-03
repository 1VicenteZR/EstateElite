import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { visitasService } from '../services/visitasService';
import { propiedadesService } from '../services/propiedadesService';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import imgUrl from '../utils/imgUrl';

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const tiempoTranscurrido = (fecha) => {
  const diff = Date.now() - new Date(fecha).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h}h`;
  return `hace ${Math.floor(h / 24)} días`;
};

const formatPrecio = (precio) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(precio);

const TIPO_LABEL = { casa: 'Casa', departamento: 'Depto', terreno: 'Terreno', local: 'Local' };
const ROL_LABEL  = { admin: 'Admin', agente: 'Agente', comprador: 'Comprador' };
const ROL_COLOR  = { admin: 'bg-error/10 text-error', agente: 'bg-teal/10 text-teal', comprador: 'bg-primary/10 text-primary' };

const AvatarLetra = ({ nombre, className = '' }) => (
  <div className={`bg-primary-container flex items-center justify-center text-white font-headline font-bold ${className}`}>
    {nombre?.charAt(0)?.toUpperCase() || '?'}
  </div>
);

const StatCard = ({ icono, etiqueta, valor, sub, accentClass, onClick }) => {
  const cls = `bg-white p-6 rounded-xl border border-outline-variant hover:-translate-y-1 transition-transform duration-300 text-left w-full ${onClick ? 'cursor-pointer' : ''}`;
  const inner = (
    <>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${accentClass || 'bg-surface-low'}`}>
        {icono}
      </div>
      <p className="text-on-surface-variant text-[11px] font-bold uppercase tracking-widest mb-1">{etiqueta}</p>
      <p className="font-headline text-[30px] font-bold text-on-surface leading-none">{valor}</p>
      {sub && <p className="text-on-surface-variant text-[12px] mt-1">{sub}</p>}
    </>
  );
  return onClick
    ? <button className={cls} style={SHADOW} onClick={onClick}>{inner}</button>
    : <div className={cls} style={SHADOW}>{inner}</div>;
};

const Skeleton = () => (
  <div className="animate-pulse space-y-6">
    <div className="h-10 bg-surface-dim rounded-lg w-1/3" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => <div key={i} className="h-36 bg-surface-dim rounded-xl" />)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 h-80 bg-surface-dim rounded-xl" />
      <div className="h-80 bg-surface-dim rounded-xl" />
    </div>
  </div>
);

// ─── DASHBOARD AGENTE ────────────────────────────────────────────────────────
const CARD_SHADOW = { boxShadow: '0 2px 4px rgba(0,0,0,0.05), 0 12px 24px rgba(0,0,0,0.04)' };

const StatAgente = ({ icono, label, valor, urgente, onClick }) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-xl p-6 border border-outline-variant flex flex-col gap-3 relative overflow-hidden ${onClick ? 'cursor-pointer hover:bg-surface-low transition-colors' : ''}`}
    style={CARD_SHADOW}
  >
    {urgente && <div className="absolute top-0 right-0 w-1 h-full bg-error" />}
    <div className="flex items-center gap-2 text-on-surface-variant">
      {icono}
      <span className="text-[14px] font-semibold tracking-wide">{label}</span>
    </div>
    <div className={`font-headline text-[32px] font-semibold leading-none ${urgente ? 'text-error' : 'text-on-surface'}`}>
      {valor}
    </div>
    {urgente && Number(valor) > 0 && (
      <span className="text-[12px] font-semibold px-2.5 py-1 rounded-full w-fit" style={{ backgroundColor: '#ffdad6', color: '#93000a' }}>
        Urgente
      </span>
    )}
  </div>
);

const ESTADO_VISITA = {
  pendiente:  { texto: 'Pendiente',  bg: '#fff3cd', color: '#856404' },
  confirmada: { texto: 'Confirmada', bg: '#d1e7dd', color: '#0f5132' },
  cancelada:  { texto: 'Cancelada',  bg: '#f8d7da', color: '#721c24' },
};

const DashboardAgente = ({ usuario }) => {
  const navigate = useNavigate();
  const [st,    setSt]    = useState(null);
  const [props, setProps] = useState([]);
  const [visitas, setVisitas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardService.stats(),
      dashboardService.propiedades(),
      visitasService.listar(),
    ])
      .then(([s, p, v]) => { setSt(s); setProps(p.propiedades); setVisitas(v.visitas || []); })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  const confirmarVisita = async (vid) => {
    try {
      await visitasService.actualizar(vid, { estado: 'confirmada' });
      setVisitas((prev) => prev.map((v) => v.id === vid ? { ...v, estado: 'confirmada' } : v));
    } catch {}
  };

  const cancelarVisita = async (vid) => {
    try {
      await visitasService.actualizar(vid, { estado: 'cancelada' });
      setVisitas((prev) => prev.map((v) => v.id === vid ? { ...v, estado: 'cancelada' } : v));
    } catch {}
  };

  if (cargando) return <Skeleton />;
  const s = st || { totalPropiedades: 0, totalFavoritos: 0, totalConversaciones: 0, noLeidos: 0 };

  const fechaHoy = (() => {
    const f = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return f.charAt(0).toUpperCase() + f.slice(1);
  })();

  const IcoHome = <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>;
  const IcoHeart = <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>;
  const IcoChat  = <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;
  const IcoMail  = <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;

  return (
    <>
      {/* Bienvenida */}
      <section className="flex flex-col gap-2 mb-8">
        <h1 className="font-headline text-[40px] md:text-[48px] font-bold text-on-surface leading-tight">
          ¡Bienvenido de nuevo, {usuario?.nombre?.split(' ')[0]}!
        </h1>
        <p className="text-on-surface-variant text-[18px]">{fechaHoy}</p>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatAgente icono={IcoHome}  label="Propiedades Activas"      valor={s.totalPropiedades}    onClick={() => navigate('/agente/propiedades')} />
        <StatAgente icono={IcoHeart} label="Total de Favoritos"        valor={s.totalFavoritos} />
        <StatAgente icono={IcoChat}  label="Conversaciones Abiertas"   valor={s.totalConversaciones}  onClick={() => navigate('/mensajes')} />
        <StatAgente icono={IcoMail}  label="Mensajes sin Leer"         valor={s.noLeidos}  urgente={s.noLeidos > 0}  onClick={() => navigate('/mensajes')} />
      </section>

      {/* Visitas pendientes */}
      {visitas.filter((v) => v.estado === 'pendiente').length > 0 && (
        <section className="mb-8">
          <h2 className="font-headline text-[20px] font-semibold text-on-surface mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Visitas por confirmar
            <span className="text-[13px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#fff3cd', color: '#856404' }}>
              {visitas.filter((v) => v.estado === 'pendiente').length}
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visitas.filter((v) => v.estado === 'pendiente').slice(0, 6).map((v) => (
              <div key={v.id} className="bg-white rounded-xl border border-outline-variant p-4 flex flex-col gap-3" style={CARD_SHADOW}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[14px] text-on-surface line-clamp-1">{v.propiedad?.titulo}</p>
                    <p className="text-[12px] text-on-surface-variant">{v.comprador?.nombre}</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-1 rounded-full flex-shrink-0" style={ESTADO_VISITA[v.estado]}>
                    {ESTADO_VISITA[v.estado]?.texto}
                  </span>
                </div>
                <div className="text-[13px] text-on-surface flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {new Date(v.fecha + 'T00:00:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })} a las {v.hora}
                </div>
                {v.notas && <p className="text-[12px] text-on-surface-variant italic line-clamp-2">{v.notas}</p>}
                <div className="flex gap-2 pt-1">
                  <button onClick={() => confirmarVisita(v.id)} className="flex-1 py-2 bg-teal/10 text-teal font-semibold text-[12px] rounded-lg hover:bg-teal/20 transition-colors">Confirmar</button>
                  <button onClick={() => cancelarVisita(v.id)} className="flex-1 py-2 bg-error/10 text-error font-semibold text-[12px] rounded-lg hover:bg-error/20 transition-colors">Cancelar</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tabla propiedades + Accesos rápidos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Mis propiedades más vistas */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[24px] font-semibold text-on-surface">Mis Propiedades más Vistas</h2>
            <Link to="/agente/propiedades" className="text-[14px] font-semibold text-primary flex items-center gap-1 hover:underline">
              Ver todas
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          </div>

          <div className="bg-white border border-outline-variant rounded-xl overflow-hidden" style={CARD_SHADOW}>
            {/* Header tabla */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 bg-surface-low border-b border-outline-variant text-[14px] font-semibold text-on-surface-variant tracking-wide">
              <div className="col-span-6">Propiedad</div>
              <div className="col-span-3 text-center">Favoritos</div>
              <div className="col-span-3 text-right">Estado</div>
            </div>

            {props.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-on-surface-variant text-[14px] mb-4">No tienes propiedades publicadas aún.</p>
                <Link to="/agente/propiedades/nueva" className="bg-primary text-white text-[13px] font-semibold px-5 py-2.5 rounded-lg">Publicar propiedad</Link>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-outline-variant">
                {props.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-surface-low transition-colors ${idx % 2 === 1 ? 'bg-surface' : ''}`}
                  >
                    {/* Propiedad */}
                    <div className="col-span-6 flex items-center gap-4">
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container">
                        {p.imagenes?.[0]
                          ? <img src={imgUrl(p.imagenes[0].url)} alt={p.titulo} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-outline">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                            </div>}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-[15px] text-on-surface line-clamp-1">{p.titulo}</span>
                        <span className="text-[12px] text-on-surface-variant mt-0.5 capitalize">{p.tipo} · {p.operacion}</span>
                      </div>
                    </div>

                    {/* Favoritos */}
                    <div className="col-span-3 flex items-center justify-center gap-1.5 text-[15px] text-on-surface">
                      <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 ${p.totalFavoritos > 0 ? 'text-teal' : 'text-outline-variant'}`} fill={p.totalFavoritos > 0 ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke={p.totalFavoritos > 0 ? 'none' : 'currentColor'}>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      {p.totalFavoritos}
                    </div>

                    {/* Estado */}
                    <div className="col-span-3 flex justify-end">
                      {p.activo
                        ? <span className="text-[12px] font-medium px-3 py-1 rounded-full border border-outline-variant bg-surface-highest text-on-surface">Activo</span>
                        : <span className="text-[12px] font-medium px-3 py-1 rounded-full border border-outline-variant bg-surface-dim text-on-surface-variant">Inactivo</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Accesos rápidos */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <h2 className="font-headline text-[24px] font-semibold text-on-surface">Accesos Rápidos</h2>
          <div className="flex flex-col gap-4">
            <button
              onClick={() => navigate('/agente/propiedades/nueva')}
              className="w-full bg-primary text-white text-[14px] font-semibold h-16 rounded-xl flex items-center justify-center gap-3 hover:bg-primary-container transition-colors active:scale-95"
              style={CARD_SHADOW}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Publicar propiedad
            </button>
            <button
              onClick={() => navigate('/mensajes')}
              className="w-full bg-white text-on-surface border border-outline-variant text-[14px] font-semibold h-16 rounded-xl flex items-center justify-center gap-3 hover:bg-surface-low transition-colors active:scale-95"
              style={CARD_SHADOW}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              Ver mensajes
            </button>
            <button
              onClick={() => navigate(`/agentes/${usuario?.id}`)}
              className="w-full bg-white text-on-surface border border-outline-variant text-[14px] font-semibold h-16 rounded-xl flex items-center justify-center gap-3 hover:bg-surface-low transition-colors active:scale-95"
              style={CARD_SHADOW}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              Ver mi perfil público
            </button>
          </div>
        </section>
      </div>
    </>
  );
};

// ─── DASHBOARD COMPRADOR ─────────────────────────────────────────────────────
const DashboardComprador = ({ usuario }) => {
  const navigate = useNavigate();
  const [d, setD]       = useState(null);
  const [cargando, setCargando] = useState(true);
  const [historial, setHistorial] = useState([]);

  useEffect(() => {
    dashboardService.comprador().then(setD).catch(() => setD(null)).finally(() => setCargando(false));

    // Cargar historial desde localStorage
    try {
      const ids = JSON.parse(localStorage.getItem('ee_historial') || '[]').slice(0, 4);
      if (ids.length > 0) {
        Promise.all(ids.map((id) => propiedadesService.obtener(id).then((r) => r.propiedad).catch(() => null)))
          .then((items) => setHistorial(items.filter(Boolean)));
      }
    } catch {}
  }, []);

  if (cargando) return <Skeleton />;
  const data = d || { totalFavoritos: 0, totalConversaciones: 0, noLeidos: 0, ultimosFavoritos: [], ultimasConversaciones: [] };

  return (
    <>
      <div className="mb-10">
        <h1 className="font-headline text-[32px] md:text-[40px] font-bold text-on-surface">¡Bienvenido, {usuario?.nombre}!</h1>
        <p className="text-on-surface-variant text-[16px] mt-1">Encuentra tu próxima propiedad ideal.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <StatCard etiqueta="Favoritos" valor={data.totalFavoritos} sub="propiedades guardadas"
          onClick={() => navigate('/favoritos')}
          icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-on-surface" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>}
        />
        <StatCard etiqueta="Consultas activas" valor={data.totalConversaciones} sub="con agentes"
          onClick={() => navigate('/mensajes')}
          icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-on-surface" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
        />
        <StatCard etiqueta="Sin leer" valor={data.noLeidos} sub={data.noLeidos > 0 ? 'mensajes nuevos' : 'todo al día'}
          onClick={() => navigate('/mensajes')}
          accentClass={data.noLeidos > 0 ? 'bg-error/10' : 'bg-surface-low'}
          icono={<svg xmlns="http://www.w3.org/2000/svg" className={`w-6 h-6 ${data.noLeidos > 0 ? 'text-error' : 'text-on-surface'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Últimos favoritos */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-outline-variant overflow-hidden" style={SHADOW}>
          <div className="px-6 py-5 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-[18px] font-bold text-on-surface">Tus favoritos recientes</h2>
            <Link to="/favoritos" className="text-primary text-[13px] font-semibold hover:underline">Ver todos →</Link>
          </div>
          {data.ultimosFavoritos.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              </div>
              <p className="text-on-surface-variant text-[14px] mb-4">Aún no guardas ninguna propiedad.</p>
              <button onClick={() => navigate('/propiedades')} className="bg-primary text-white text-[13px] font-semibold px-5 py-2 rounded-lg">Explorar propiedades</button>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant">
              {data.ultimosFavoritos.map((p) => (
                <button key={p.id} onClick={() => navigate(`/propiedades/${p.id}`)} className="w-full flex items-center gap-4 px-6 py-4 hover:bg-surface transition-colors text-left">
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container">
                    {p.imagenes?.[0]
                      ? <img src={imgUrl(p.imagenes[0].url)} alt={p.titulo} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-outline"><svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[14px] text-on-surface truncate">{p.titulo}</p>
                    <p className="text-teal font-bold text-[13px] mt-0.5">{formatPrecio(p.precio)}</p>
                    <p className="text-on-surface-variant text-[12px] mt-0.5">{[p.colonia, p.ciudad].filter(Boolean).join(', ')}</p>
                  </div>
                  <span className={`flex-shrink-0 text-[11px] font-semibold px-2 py-1 rounded-full ${p.operacion === 'venta' ? 'bg-teal/10 text-teal' : 'bg-secondary/10 text-secondary'}`}>
                    {p.operacion === 'venta' ? 'Venta' : 'Renta'}
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="px-6 py-4 border-t border-outline-variant">
            <button onClick={() => navigate('/propiedades')} className="w-full py-3 bg-primary text-white rounded-lg text-[14px] font-semibold hover:opacity-90 transition-opacity">
              Explorar más propiedades
            </button>
          </div>
        </div>

        {/* Últimas conversaciones */}
        <div className="bg-white rounded-xl border border-outline-variant flex flex-col" style={SHADOW}>
          <div className="px-6 py-5 border-b border-outline-variant">
            <h2 className="font-headline text-[18px] font-bold text-on-surface">Tus consultas</h2>
          </div>
          <div className="flex-1 p-3 space-y-1 overflow-y-auto">
            {data.ultimasConversaciones.length === 0
              ? <p className="text-center text-on-surface-variant text-[13px] py-10">Aún no has contactado ningún agente.</p>
              : data.ultimasConversaciones.map((conv) => (
                <button key={conv.id} onClick={() => navigate('/mensajes')} className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-surface transition-colors text-left">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-outline-variant">
                    {conv.agente?.avatar
                      ? <img src={conv.agente.avatar} alt={conv.agente.nombre} className="w-full h-full object-cover" />
                      : <AvatarLetra nombre={conv.agente?.nombre} className="w-full h-full text-sm" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[13px] text-on-surface truncate">{conv.agente?.nombre}</span>
                      <span className="text-[10px] text-on-surface-variant ml-2 flex-shrink-0">{tiempoTranscurrido(conv.updated_at)}</span>
                    </div>
                    <p className="text-[12px] text-on-surface-variant truncate mt-0.5">{conv.ultimo_mensaje || 'Nueva conversación'}</p>
                    <p className="text-[11px] text-teal font-semibold mt-0.5 truncate">{conv.propiedad?.titulo}</p>
                  </div>
                  {conv.no_leidos_comprador > 0 && <span className="w-2 h-2 rounded-full bg-error flex-shrink-0 self-center" />}
                </button>
              ))}
          </div>
          <div className="p-4 border-t border-outline-variant">
            <button onClick={() => navigate('/mensajes')} className="w-full py-3 border border-outline-variant rounded-lg text-[14px] font-semibold text-on-surface hover:bg-on-surface hover:text-white transition-all duration-200">
              Ver todos los mensajes
            </button>
          </div>
        </div>
      </div>

      {/* Vistas recientemente */}
      {historial.length > 0 && (
        <div className="mt-8">
          <h2 className="font-headline text-[20px] font-bold text-on-surface mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Vistas recientemente
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {historial.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/propiedades/${p.id}`)}
                className="text-left bg-white rounded-xl border border-outline-variant overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className="aspect-[4/3] overflow-hidden bg-surface-dim">
                  {p.imagenes?.[0]?.url
                    ? <img src={imgUrl(p.imagenes[0].url)} alt={p.titulo} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    : <div className="w-full h-full flex items-center justify-center text-outline-variant">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                      </div>}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-[13px] text-on-surface line-clamp-1">{p.titulo}</p>
                  <p className="text-teal font-bold text-[12px] mt-0.5">{formatPrecio(p.precio)}</p>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">{p.ciudad}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

// ─── DASHBOARD ADMIN ─────────────────────────────────────────────────────────
const DashboardAdmin = ({ usuario }) => {
  const navigate = useNavigate();
  const [d, setD]       = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    dashboardService.admin().then(setD).catch(() => setD(null)).finally(() => setCargando(false));
  }, []);

  if (cargando) return <Skeleton />;
  const data = d || { totalUsuarios: 0, totalAgentes: 0, totalCompradores: 0, totalPropiedades: 0, totalConversaciones: 0, totalMensajes: 0, ultimosUsuarios: [], ultimasPropiedades: [] };

  return (
    <>
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="font-headline text-[32px] md:text-[40px] font-bold text-on-surface">Panel de control</h1>
          <span className="bg-error/10 text-error text-[11px] font-bold uppercase tracking-widest px-2 py-1 rounded-lg">Admin</span>
        </div>
        <p className="text-on-surface-variant text-[16px]">Hola, {usuario?.nombre}. Resumen global de la plataforma.</p>
      </div>

      {/* Acciones rápidas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Gestionar usuarios', desc: 'Crear, editar y moderar', href: '/admin/usuarios', color: 'bg-primary/10 text-primary',
            icono: <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
          { label: 'Gestionar propiedades', desc: 'Revisar y moderar', href: '/admin/propiedades', color: 'bg-teal/10 text-teal',
            icono: <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg> },
          { label: 'Publicar propiedad', desc: 'Nueva listado', href: '/agente/propiedades/nueva', color: 'bg-secondary/10 text-secondary',
            icono: <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></svg> },
          { label: 'Ver mensajes', desc: 'Conversaciones activas', href: '/mensajes', color: 'bg-error/10 text-error',
            icono: <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg> },
        ].map(({ label, desc, href, color, icono }) => (
          <button key={href} onClick={() => navigate(href)} className="bg-white p-5 rounded-xl border border-outline-variant hover:-translate-y-1 transition-all duration-200 text-left group" style={SHADOW}>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>{icono}</div>
            <p className="font-semibold text-[14px] text-on-surface group-hover:text-primary transition-colors">{label}</p>
            <p className="text-on-surface-variant text-[12px] mt-0.5">{desc}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <StatCard etiqueta="Usuarios activos" valor={data.totalUsuarios} sub={`${data.totalAgentes} agentes · ${data.totalCompradores} compradores`}
          icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-on-surface" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <StatCard etiqueta="Propiedades" valor={data.totalPropiedades} sub="publicadas en la plataforma"
          icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-on-surface" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>}
        />
        <StatCard etiqueta="Conversaciones" valor={data.totalConversaciones} sub={`${data.totalMensajes} mensajes totales`}
          icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-on-surface" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Últimos usuarios */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-outline-variant overflow-hidden" style={SHADOW}>
          <div className="px-6 py-5 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-[18px] font-bold text-on-surface">Últimos registros</h2>
            <button onClick={() => navigate('/admin/usuarios')} className="text-primary text-[13px] font-semibold hover:underline">Ver todos →</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface text-on-surface-variant text-[11px] font-bold uppercase tracking-wider">
                  <th className="px-6 py-3">Usuario</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {data.ultimosUsuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-surface transition-colors cursor-pointer" onClick={() => navigate('/admin/usuarios')}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
                          <AvatarLetra nombre={u.nombre} className="w-full h-full text-sm" />
                        </div>
                        <span className="font-semibold text-[13px] text-on-surface">{u.nombre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-on-surface-variant text-[13px]">{u.email}</td>
                    <td className="px-4 py-4">
                      <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${ROL_COLOR[u.rol] || 'bg-surface text-on-surface'}`}>
                        {ROL_LABEL[u.rol] || u.rol}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-on-surface-variant text-[12px]">{tiempoTranscurrido(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-outline-variant">
            <button onClick={() => navigate('/admin/usuarios')} className="w-full py-3 bg-primary text-white rounded-lg text-[14px] font-semibold hover:opacity-90 transition-opacity">
              Gestionar todos los usuarios
            </button>
          </div>
        </div>

        {/* Últimas propiedades */}
        <div className="bg-white rounded-xl border border-outline-variant flex flex-col" style={SHADOW}>
          <div className="px-6 py-5 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-[18px] font-bold text-on-surface">Últimas propiedades</h2>
            <button onClick={() => navigate('/admin/propiedades')} className="text-primary text-[13px] font-semibold hover:underline">Ver todas →</button>
          </div>
          <div className="flex-1 divide-y divide-outline-variant overflow-y-auto">
            {data.ultimasPropiedades.length === 0
              ? <p className="text-center text-on-surface-variant text-[13px] py-10">Sin propiedades publicadas.</p>
              : data.ultimasPropiedades.map((p) => (
                <button key={p.id} onClick={() => navigate(`/propiedades/${p.id}`)} className="w-full flex items-center gap-3 px-5 py-4 hover:bg-surface transition-colors text-left">
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container">
                    {p.imagenes?.[0]
                      ? <img src={imgUrl(p.imagenes[0].url)} alt={p.titulo} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-outline"><svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[13px] text-on-surface truncate">{p.titulo}</p>
                    <p className="text-teal font-bold text-[12px] mt-0.5">{formatPrecio(p.precio)}</p>
                    <p className="text-on-surface-variant text-[11px] mt-0.5">por {p.agente?.nombre}</p>
                  </div>
                </button>
              ))}
          </div>
          <div className="p-4 border-t border-outline-variant">
            <button onClick={() => navigate('/admin/propiedades')} className="w-full py-3 border border-outline-variant rounded-lg text-[14px] font-semibold text-on-surface hover:bg-on-surface hover:text-white transition-all duration-200">
              Gestionar propiedades
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

// ─── PÁGINA PRINCIPAL ─────────────────────────────────────────────────────────
const DashboardPage = () => {
  const { usuario } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <main className="max-w-container mx-auto px-4 md:px-10 py-8 flex-grow w-full">
        {usuario?.rol === 'admin'     && <DashboardAdmin     usuario={usuario} />}
        {usuario?.rol === 'agente'    && <DashboardAgente    usuario={usuario} />}
        {usuario?.rol === 'comprador' && <DashboardComprador usuario={usuario} />}
      </main>
      <Footer />
    </div>
  );
};

export default DashboardPage;
