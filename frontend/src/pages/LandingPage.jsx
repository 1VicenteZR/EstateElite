import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { propiedadesService } from '../services/propiedadesService';
import imgUrl from '../utils/imgUrl';

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.04), 0 12px 24px rgba(19,27,46,0.06)' };

const TIPOS = ['Casa', 'Departamento', 'Local', 'Terreno', 'Oficina', 'Bodega'];
const OPERACIONES = ['venta', 'renta'];

const formatPrecio = (p) => {
  if (!p) return '-';
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(p);
};

const PropCard = ({ prop }) => {
  const foto = prop.fotos?.[0];
  return (
    <Link
      to={`/propiedades/${prop.id}`}
      className="bg-white rounded-xl overflow-hidden border border-outline-variant group cursor-pointer transition-transform duration-300 hover:-translate-y-1"
      style={SHADOW}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-surface-container">
        {foto ? (
          <img
            src={imgUrl(foto)}
            alt={prop.titulo}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-surface-container">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <div className="absolute top-4 left-4 bg-on-tertiary-container text-white px-3 py-1 rounded-full text-[11px] font-bold uppercase">
          {prop.operacion === 'renta' ? 'Renta' : 'Nuevo'}
        </div>
      </div>
      <div className="p-6">
        <p className="font-headline text-[20px] font-bold text-secondary-container mb-1" style={{ color: '#682c00' }}>
          {formatPrecio(prop.precio)}
          {prop.operacion === 'renta' && <span className="text-[13px] font-normal text-on-surface-variant"> /mes</span>}
        </p>
        <h3 className="font-headline text-[18px] font-bold text-on-surface mb-1 truncate">{prop.titulo}</h3>
        <p className="font-body text-body-md text-on-surface-variant mb-4 flex items-center gap-1 truncate">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {prop.ciudad || prop.colonia || 'México'}
        </p>
        <div className="flex items-center gap-5 pt-4 border-t border-outline-variant">
          {prop.recamaras != null && (
            <div className="flex items-center gap-1.5 font-body text-label-md text-on-surface-variant">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
              {prop.recamaras}
            </div>
          )}
          {prop.banos != null && (
            <div className="flex items-center gap-1.5 font-body text-label-md text-on-surface-variant">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h.01M8 3h8a2 2 0 012 2v16H6V5a2 2 0 012-2z" /></svg>
              {prop.banos}
            </div>
          )}
          {prop.m2 && (
            <div className="flex items-center gap-1.5 font-body text-label-md text-on-surface-variant">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
              {prop.m2} m²
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

const Paso = ({ num, icono, titulo, descripcion, color }) => (
  <div className="text-center group">
    <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-transform duration-300 group-hover:rotate-6 ${color}`}>
      {icono}
    </div>
    <h3 className="font-headline text-[20px] font-bold text-on-surface mb-3">{num}. {titulo}</h3>
    <p className="font-body text-body-md text-on-surface-variant max-w-xs mx-auto">{descripcion}</p>
  </div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [tipo, setTipo] = useState('');
  const [operacion, setOperacion] = useState('');
  const [propiedades, setPropiedades] = useState([]);

  useEffect(() => {
    propiedadesService.listar({ limit: 3, activo: true })
      .then((data) => {
        const arr = Array.isArray(data) ? data : (data?.propiedades || []);
        setPropiedades(arr.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const buscar = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (busqueda) params.set('busqueda', busqueda);
    if (tipo) params.set('tipo', tipo);
    if (operacion) params.set('operacion', operacion);
    navigate(`/propiedades?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Hero */}
      <section
        className="relative min-h-[calc(100vh-80px)] flex items-center overflow-hidden"
        style={{ background: 'linear-gradient(to right, rgba(11,28,48,0.75) 0%, rgba(11,28,48,0.35) 60%, transparent 100%), linear-gradient(135deg, #1a2840 0%, #0d2236 50%, #131b2e 100%)' }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute right-0 top-0 w-1/2 h-full opacity-20" style={{ background: 'radial-gradient(circle at 70% 40%, rgba(88,121,170,0.4) 0%, transparent 60%)' }} />
        </div>

        <div className="relative z-10 max-w-container mx-auto px-4 md:px-10 py-20 w-full">
          <div className="max-w-2xl">
            <h1 className="font-headline text-[44px] md:text-[60px] font-bold text-white leading-tight mb-4">
              Encuentra el hogar de tus sueños
            </h1>
            <p className="font-body text-body-lg text-white/75 mb-10 max-w-lg">
              Explora la selección más exclusiva de propiedades premium en las mejores ubicaciones del país.
            </p>

            {/* Barra de búsqueda */}
            <form onSubmit={buscar} className="p-2 rounded-xl shadow-xl flex flex-col md:flex-row gap-2 max-w-3xl" style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)' }}>
              <div className="flex-1 flex items-center px-4 py-2 bg-white rounded-lg border border-outline-variant focus-within:border-primary">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-outline mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Ciudad, colonia o palabra clave"
                  className="bg-transparent border-none focus:ring-0 w-full font-body text-body-md text-on-surface outline-none"
                />
              </div>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="md:w-44 px-4 py-3 bg-white rounded-lg border border-outline-variant font-body text-body-md text-on-surface focus:border-primary outline-none"
              >
                <option value="">Tipo</option>
                {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select
                value={operacion}
                onChange={(e) => setOperacion(e.target.value)}
                className="md:w-36 px-4 py-3 bg-white rounded-lg border border-outline-variant font-body text-body-md text-on-surface focus:border-primary outline-none"
              >
                <option value="">Operación</option>
                <option value="venta">Venta</option>
                <option value="renta">Renta</option>
              </select>
              <button type="submit" className="bg-primary text-white px-8 py-3 rounded-lg font-body font-bold text-label-md hover:bg-primary/90 transition-all active:scale-95">
                Buscar
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-surface-container border-b border-outline-variant">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[['2,500+', 'Propiedades'], ['150+', 'Agentes'], ['12', 'Ciudades'], ['10k+', 'Clientes Felices']].map(([val, lbl]) => (
              <div key={lbl}>
                <p className="font-headline text-[32px] font-bold text-primary mb-1">{val}</p>
                <p className="font-body text-label-md text-on-surface-variant uppercase tracking-widest text-[11px]">{lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Propiedades destacadas */}
      <section className="py-24 bg-surface">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-headline text-[32px] font-bold text-on-surface mb-2">Propiedades Destacadas</h2>
              <p className="font-body text-body-md text-on-surface-variant">Descubre nuestra curaduría de las mejores residencias disponibles hoy.</p>
            </div>
            <Link to="/propiedades" className="hidden md:flex items-center gap-2 text-primary font-body font-semibold text-label-md group hover:gap-3 transition-all">
              Ver todas
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          {propiedades.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {propiedades.map((p) => <PropCard key={p.id} prop={p} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl overflow-hidden border border-outline-variant animate-pulse bg-white" style={SHADOW}>
                  <div className="aspect-[16/9] bg-surface-container" />
                  <div className="p-6 space-y-3">
                    <div className="h-5 bg-surface-container rounded w-1/3" />
                    <div className="h-5 bg-surface-container rounded w-2/3" />
                    <div className="h-4 bg-surface-container rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 text-center md:hidden">
            <Link to="/propiedades" className="w-full inline-block border-2 border-primary text-primary px-8 py-3 rounded-xl font-body font-bold text-label-md hover:bg-primary/5 transition-colors">
              Ver todas las propiedades
            </Link>
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="py-24 bg-surface-container">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-headline text-[32px] font-bold text-on-surface mb-4">¿Cómo funciona?</h2>
            <p className="font-body text-body-md text-on-surface-variant">Tu camino hacia la propiedad perfecta es más simple de lo que imaginas.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <Paso
              num={1}
              titulo="Buscar"
              descripcion="Utiliza nuestros filtros avanzados para encontrar exactamente lo que necesitas en nuestra base de datos exclusiva."
              color="bg-primary text-white"
              icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
            />
            <Paso
              num={2}
              titulo="Contactar"
              descripcion="Conéctate directamente con agentes expertos que te guiarán en cada paso de la visita y negociación."
              color="bg-secondary-container text-on-secondary-container"
              icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
            />
            <Paso
              num={3}
              titulo="Cerrar trato"
              descripcion="Te acompañamos en todo el proceso legal y administrativo para asegurar una transacción segura y sin fricciones."
              color="text-white"
              icono={<svg xmlns="http://www.w3.org/2000/svg" className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: '#fff' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>}
              colorExtra="bg-on-tertiary-container"
            />
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-24 bg-primary-container">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="max-w-xl">
              <h2 className="font-headline text-[36px] md:text-[44px] font-bold text-white mb-5">
                Únete a la élite inmobiliaria
              </h2>
              <p className="font-body text-body-lg text-white/65">
                Ya seas un comprador buscando su próximo hogar o un agente buscando expandir su red, EstateElite es tu plataforma definitiva.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <Link to="/register" className="inline-flex items-center justify-center bg-white text-primary px-10 py-4 rounded-xl font-body font-bold text-label-md hover:bg-surface-container transition-colors active:scale-95">
                Registrarme
              </Link>
              <Link to="/propiedades" className="inline-flex items-center justify-center border-2 border-white/40 text-white px-10 py-4 rounded-xl font-body font-bold text-label-md hover:bg-white/10 transition-colors active:scale-95">
                Ver propiedades
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
