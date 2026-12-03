import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { agentesService } from '../services/agentesService';
import { adminService } from '../services/adminService';
import { resenasService } from '../services/resenasService';
import PropertyCard from '../components/ui/PropertyCard';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

import imgUrl from '../utils/imgUrl';

const Estrellas = ({ valor, onSelect = null, size = 'md' }) => {
  const [hover, setHover] = useState(0);
  const sz = size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map((s) => (
        <span
          key={s}
          onMouseEnter={() => onSelect && setHover(s)}
          onMouseLeave={() => onSelect && setHover(0)}
          onClick={() => onSelect?.(s)}
          className={`${sz} ${onSelect ? 'cursor-pointer' : ''} transition-colors`}
          style={{ color: s <= (hover || valor) ? '#f59e0b' : '#d1d5db' }}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const PerfilAgentePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario, esAdmin, autenticado } = useAuth();

  const [agente, setAgente]       = useState(null);
  const [propiedades, setPropiedades] = useState([]);
  const [cargando, setCargando]   = useState(true);
  const [toggling, setToggling]   = useState(false);
  const [toast, setToast]         = useState('');

  const [resenas, setResenas]       = useState([]);
  const [promedioRes, setPromedioRes] = useState(0);
  const [formResena, setFormResena] = useState({ calificacion: 0, comentario: '' });
  const [enviandoRes, setEnviandoRes] = useState(false);
  const esComprador = autenticado && usuario?.rol === 'comprador';

  const esPropioAgente = autenticado && usuario?.id === agente?.id;
  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  useEffect(() => {
    agentesService.perfil(id)
      .then((d) => { setAgente(d.agente); setPropiedades(d.propiedades); })
      .catch(() => setAgente(null))
      .finally(() => setCargando(false));
    resenasService.listar(id)
      .then((d) => { setResenas(d.resenas || []); setPromedioRes(d.promedio || 0); })
      .catch(() => {});
  }, [id]);

  const enviarResena = async (e) => {
    e.preventDefault();
    if (!formResena.calificacion) return;
    setEnviandoRes(true);
    try {
      await resenasService.crear(id, formResena);
      const d = await resenasService.listar(id);
      setResenas(d.resenas || []); setPromedioRes(d.promedio || 0);
      setFormResena({ calificacion: 0, comentario: '' });
      mostrarToast('¡Reseña publicada!');
    } catch { mostrarToast('Error al publicar reseña'); }
    finally { setEnviandoRes(false); }
  };

  const handleToggleActivo = async () => {
    setToggling(true);
    try {
      await adminService.actualizarUsuario(agente.id, { activo: !agente.activo });
      setAgente((prev) => ({ ...prev, activo: !prev.activo }));
      mostrarToast(agente.activo ? 'Agente desactivado' : 'Agente activado');
    } catch { mostrarToast('Error al cambiar estado'); }
    finally { setToggling(false); }
  };

  if (cargando) return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <div className="flex-grow flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-2 border-primary border-t-transparent rounded-full" />
      </div>
      <Footer />
    </div>
  );

  if (!agente) return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <div className="flex-grow flex flex-col items-center justify-center gap-4 py-24">
        <p className="font-headline text-[20px] font-bold text-on-surface">Agente no encontrado</p>
        <Link to="/propiedades" className="text-primary text-[14px] font-semibold hover:underline">Ver propiedades →</Link>
      </div>
      <Footer />
    </div>
  );

  const avatarUrl = imgUrl(agente.avatar);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-on-surface text-white px-5 py-3 rounded-xl text-[14px] font-semibold shadow-lg">
          {toast}
        </div>
      )}

      {/* Header de perfil */}
      <section className="bg-surface-container py-14 md:py-20 border-b border-outline-variant">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">

            {/* Avatar */}
            <div className="flex-shrink-0 relative">
              <div className="w-32 h-32 md:w-44 md:h-44 rounded-full overflow-hidden border-4 border-white shadow-lg flex-shrink-0" style={SHADOW}>
                {avatarUrl
                  ? <img src={avatarUrl} alt={agente.nombre} className="w-full h-full object-cover" />
                  : <div className="w-full h-full bg-primary-container flex items-center justify-center text-white font-headline font-bold" style={{ fontSize: '4rem' }}>
                      {agente.nombre?.charAt(0).toUpperCase()}
                    </div>}
              </div>
              {/* Badge activo/inactivo solo para admin */}
              {esAdmin && (
                <span className={`absolute bottom-2 right-2 text-[11px] font-bold px-2.5 py-1 rounded-full border-2 border-white ${agente.activo ? 'bg-teal text-white' : 'bg-error text-white'}`}>
                  {agente.activo ? 'Activo' : 'Inactivo'}
                </span>
              )}
            </div>

            {/* Info */}
            <div className="flex-grow text-center md:text-left">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="font-headline text-[36px] md:text-[48px] font-bold text-on-surface leading-tight">
                  {agente.nombre}
                </h1>
                {agente.verificado && (
                  <span className="flex items-center gap-1 bg-teal/10 text-teal-700 text-[13px] font-semibold px-3 py-1.5 rounded-full border border-teal/30">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Verificado
                  </span>
                )}
              </div>
              <p className="text-on-surface-variant text-[18px] font-medium mb-6">Agente Inmobiliario</p>

              {/* Teléfono + acciones */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-6">
                {agente.telefono && (
                  <div className="flex items-center gap-2.5 bg-white px-5 py-2.5 rounded-full border border-outline-variant text-on-surface-variant text-[14px]" style={SHADOW}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>{agente.telefono}</span>
                  </div>
                )}

                {/* Botón principal — depende del rol */}
                {esPropioAgente ? (
                  <Link to="/perfil" className="flex items-center gap-2 bg-primary text-white font-semibold text-[14px] px-7 py-3 rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-md">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Editar mi perfil
                  </Link>
                ) : esAdmin ? (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleToggleActivo}
                      disabled={toggling}
                      className={`flex items-center gap-2 font-semibold text-[14px] px-6 py-3 rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-md disabled:opacity-60 ${agente.activo ? 'bg-error text-white' : 'bg-teal text-white'}`}
                    >
                      {toggling ? 'Cambiando...' : agente.activo ? 'Desactivar agente' : 'Activar agente'}
                    </button>
                    <Link to="/perfil" className="flex items-center gap-2 border border-outline-variant bg-white text-on-surface font-semibold text-[14px] px-6 py-3 rounded-lg hover:bg-surface transition-colors">
                      Mi perfil
                    </Link>
                  </div>
                ) : autenticado ? (
                  <button onClick={() => navigate('/mensajes')} className="flex items-center gap-2 bg-primary text-white font-semibold text-[14px] px-7 py-3 rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-md">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    Contactar agente
                  </button>
                ) : (
                  <button onClick={() => navigate('/login')} className="flex items-center gap-2 bg-primary text-white font-semibold text-[14px] px-7 py-3 rounded-lg hover:opacity-90 active:scale-95 transition-all shadow-md">
                    Iniciar sesión para contactar
                  </button>
                )}
              </div>

              {/* Stats rápidas */}
              <div className="flex items-center justify-center md:justify-start gap-8 mt-8">
                <div className="text-center md:text-left">
                  <p className="font-headline text-[24px] font-bold text-on-surface">{propiedades.length}</p>
                  <p className="text-on-surface-variant text-[12px] font-semibold uppercase tracking-wider">Propiedades</p>
                </div>
                <div className="w-px h-8 bg-outline-variant" />
                <div className="text-center md:text-left">
                  <p className="font-headline text-[24px] font-bold text-on-surface">
                    {new Date().getFullYear() - new Date(agente.created_at).getFullYear() || '< 1'}
                  </p>
                  <p className="text-on-surface-variant text-[12px] font-semibold uppercase tracking-wider">
                    {(new Date().getFullYear() - new Date(agente.created_at).getFullYear()) === 1 ? 'Año' : 'Años'} en EstateElite
                  </p>
                </div>
                {resenas.length > 0 && (
                  <>
                    <div className="w-px h-8 bg-outline-variant" />
                    <div className="text-center md:text-left">
                      <div className="flex items-center gap-1.5">
                        <p className="font-headline text-[24px] font-bold text-on-surface">{promedioRes}</p>
                        <span style={{ color: '#f59e0b', fontSize: 20 }}>★</span>
                      </div>
                      <p className="text-on-surface-variant text-[12px] font-semibold uppercase tracking-wider">{resenas.length} Reseña{resenas.length !== 1 ? 's' : ''}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Propiedades del agente */}
      <section className="flex-grow py-16 bg-surface">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <div className="mb-10">
            <h2 className="font-headline text-[24px] font-bold text-on-surface flex items-center gap-3">
              <span className="w-1 h-7 bg-teal rounded-full inline-block" />
              Propiedades de {agente.nombre}
            </h2>
            <p className="text-on-surface-variant text-[14px] mt-2 ml-4">
              {propiedades.length > 0
                ? `${propiedades.length} propiedad${propiedades.length !== 1 ? 'es' : ''} disponible${propiedades.length !== 1 ? 's' : ''}`
                : 'No tiene propiedades activas en este momento'}
            </p>
          </div>

          {propiedades.length === 0 ? (
            <div className="py-20 flex flex-col items-center gap-4 text-center">
              <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-on-surface-variant text-[15px]">Este agente no tiene propiedades publicadas aún.</p>
              <Link to="/propiedades" className="text-primary font-semibold text-[14px] hover:underline">Ver catálogo completo →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {propiedades.map((p) => <PropertyCard key={p.id} propiedad={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Reseñas */}
      <section className="py-16 bg-surface-container border-t border-outline-variant">
        <div className="max-w-container mx-auto px-4 md:px-10">
          <h2 className="font-headline text-[24px] font-bold text-on-surface flex items-center gap-3 mb-8">
            <span className="w-1 h-7 bg-teal rounded-full inline-block" />
            Reseñas de clientes
            {promedioRes > 0 && (
              <span className="flex items-center gap-1 text-[18px] font-normal text-on-surface-variant">
                <span style={{ color: '#f59e0b' }}>★</span> {promedioRes} ({resenas.length})
              </span>
            )}
          </h2>

          {/* Formulario solo para compradores */}
          {esComprador && (
            <form onSubmit={enviarResena} className="bg-white rounded-xl border border-outline-variant p-6 mb-8 shadow-card">
              <p className="font-headline text-[16px] font-semibold text-on-surface mb-4">Escribe tu reseña</p>
              <div className="flex items-center gap-3 mb-4">
                <span className="font-body text-body-md text-on-surface-variant">Calificación:</span>
                <Estrellas valor={formResena.calificacion} onSelect={(v) => setFormResena((f) => ({ ...f, calificacion: v }))} />
              </div>
              <textarea
                value={formResena.comentario}
                onChange={(e) => setFormResena((f) => ({ ...f, comentario: e.target.value }))}
                placeholder="Cuéntanos tu experiencia con este agente..."
                rows={3}
                className="w-full px-4 py-3 rounded-lg border border-outline-variant bg-surface font-body text-body-md text-on-surface outline-none focus:border-primary transition-all resize-none mb-4"
              />
              <button
                type="submit"
                disabled={enviandoRes || !formResena.calificacion}
                className="h-10 px-6 bg-primary text-white font-body font-semibold text-label-md rounded-lg hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {enviandoRes ? 'Publicando...' : 'Publicar reseña'}
              </button>
            </form>
          )}

          {resenas.length === 0 ? (
            <p className="text-on-surface-variant font-body text-body-md">Este agente aún no tiene reseñas.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resenas.map((r) => (
                <div key={r.id} className="bg-white rounded-xl border border-outline-variant p-5 shadow-card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary-container overflow-hidden flex-shrink-0">
                      {r.comprador?.avatar
                        ? <img src={imgUrl(r.comprador.avatar)} alt={r.comprador.nombre} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-white font-bold">{r.comprador?.nombre?.charAt(0).toUpperCase()}</div>
                      }
                    </div>
                    <div>
                      <p className="font-headline font-semibold text-on-surface text-[14px]">{r.comprador?.nombre}</p>
                      <Estrellas valor={r.calificacion} size="sm" />
                    </div>
                    <p className="ml-auto font-body text-[11px] text-outline">{new Date(r.created_at).toLocaleDateString('es-MX')}</p>
                  </div>
                  {r.comentario && <p className="font-body text-body-md text-on-surface-variant leading-relaxed">{r.comentario}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PerfilAgentePage;
