import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { favoritosService } from '../services/favoritosService';
import BotonFavorito from '../components/ui/BotonFavorito';
import PaginacionIndicador from '../components/ui/PaginacionIndicador';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import imgUrl from '../utils/imgUrl';
import { formatPrecio } from '../utils/formato';

const LIMITE = 6;

const MisFavoritosPage = () => {
  const navigate = useNavigate();
  const [propiedades, setPropiedades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [paginaActual, setPaginaActual] = useState(1);

  useEffect(() => {
    favoritosService.listar()
      .then((data) => setPropiedades(data.propiedades || []))
      .catch(() => setPropiedades([]))
      .finally(() => setCargando(false));
  }, []);

  const alQuitarFavorito = (id) => {
    setPropiedades((prev) => {
      const siguiente = prev.filter((p) => p.id !== id);
      const totalPags = Math.ceil(siguiente.length / LIMITE);
      if (paginaActual > totalPags && totalPags > 0) setPaginaActual(totalPags);
      return siguiente;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-grow max-w-container mx-auto w-full px-4 md:px-10 py-12">

        {/* Header */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-headline text-headline-lg text-on-surface mb-2">Mis favoritos</h1>
              <p className="font-body text-body-lg text-on-surface-variant">Propiedades que has guardado</p>
            </div>
            {!cargando && propiedades.length > 0 && (
              <div className="bg-surface-container text-on-surface px-4 py-2 rounded-full font-body font-semibold text-label-md self-start md:self-auto whitespace-nowrap">
                {propiedades.length} propiedad{propiedades.length !== 1 ? 'es' : ''} guardada{propiedades.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>

        {/* Skeleton */}
        {cargando && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-xl bg-white border border-outline-variant animate-pulse overflow-hidden" style={{ boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' }}>
                <div className="w-full aspect-video bg-surface-dim" />
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-surface-dim rounded w-2/5" />
                  <div className="h-4 bg-surface-dim rounded w-3/5" />
                  <div className="h-4 bg-surface-dim rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Estado vacío */}
        {!cargando && propiedades.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto gap-6">
            <div className="w-24 h-24 bg-surface-container rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-outline-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <h2 className="font-headline text-headline-md text-on-surface mb-3">
                Aún no tienes favoritos guardados
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Explora el catálogo y guarda las propiedades que más te interesen para verlas más tarde.
              </p>
            </div>
            <button
              onClick={() => navigate('/propiedades')}
              className="bg-primary text-white font-body font-semibold text-label-md px-10 h-14 rounded-lg hover:bg-primary-container active:scale-95 transition-all"
            >
              Explorar propiedades
            </button>
          </div>
        )}

        {/* Grid de tarjetas */}
        {!cargando && propiedades.length > 0 && (() => {
          const totalPaginas = Math.ceil(propiedades.length / LIMITE);
          const inicio = (paginaActual - 1) * LIMITE;
          const pagina = propiedades.slice(inicio, inicio + LIMITE);
          return (<>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pagina.map((p) => {
              const imagen = imgUrl(p.imagenes?.[0]?.url);
              return (
                <div
                  key={p.id}
                  className="group bg-white rounded-xl overflow-hidden hover:-translate-y-1 transition-transform duration-300"
                  style={{ boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' }}
                >
                  {/* Imagen */}
                  <div className="relative aspect-video w-full overflow-hidden">
                    {imagen ? (
                      <img
                        src={imagen}
                        alt={p.titulo}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-surface-dim flex items-center justify-center text-outline-variant">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                    )}
                    {/* Badge operación */}
                    <span className={`absolute top-4 left-4 font-body font-semibold text-label-sm px-3 py-1 rounded-full ${
                      p.operacion === 'venta'
                        ? 'bg-teal-fixed text-teal-on-fixed'
                        : 'bg-secondary-container text-secondary-on-container'
                    }`}>
                      {p.operacion === 'venta' ? 'Venta' : 'Renta'}
                    </span>
                    {/* Botón favorito */}
                    <div className="absolute top-4 right-4">
                      <BotonFavorito
                        propiedadId={p.id}
                        inicial={true}
                        className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white"
                        onToggle={(activo) => { if (!activo) alQuitarFavorito(p.id); }}
                      />
                    </div>
                  </div>

                  {/* Contenido */}
                  <div className="p-6">
                    <h3 className="font-headline text-headline-md text-primary mb-1">
                      {formatPrecio(p.precio, p.operacion)}
                    </h3>
                    <p className="font-body font-semibold text-label-md text-on-surface-variant mb-4 truncate">
                      {p.titulo}
                    </p>

                    {/* Ubicación */}
                    <div className="flex items-center text-on-surface-variant mb-4 gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                        <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-2.079 3.698-5.142 3.698-9.249a8.25 8.25 0 10-16.5 0c0 4.107 1.754 7.17 3.698 9.249a19.58 19.58 0 002.683 2.282 16.975 16.975 0 001.144.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                      </svg>
                      <span className="font-body text-body-md truncate">
                        {[p.colonia, p.ciudad].filter(Boolean).join(', ')}
                      </span>
                    </div>

                    {/* Características */}
                    <div className="flex justify-between items-center border-t border-outline-variant pt-4 mb-6">
                      {p.metros_cuadrados && (
                        <div className="flex items-center gap-1 text-on-surface-variant">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                          </svg>
                          <span className="font-body text-label-sm">{p.metros_cuadrados} m²</span>
                        </div>
                      )}
                      {p.recamaras > 0 && (
                        <div className="flex items-center gap-1 text-on-surface-variant">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                          </svg>
                          <span className="font-body text-label-sm">{p.recamaras} Rec</span>
                        </div>
                      )}
                      {p.banos > 0 && (
                        <div className="flex items-center gap-1 text-on-surface-variant">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.5 12h15m-15 0a7.5 7.5 0 1015 0m-15 0a7.5 7.5 0 0115 0M4.5 12V6.75A2.25 2.25 0 016.75 4.5h.75" />
                          </svg>
                          <span className="font-body text-label-sm">{p.banos} Baños</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => navigate(`/propiedades/${p.id}`)}
                      className="w-full border-2 border-primary-container text-primary-container font-body font-semibold text-label-md py-3 rounded-lg hover:bg-primary-container hover:text-white transition-all"
                    >
                      Ver detalle
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <PaginacionIndicador
            paginaActual={paginaActual}
            totalPaginas={totalPaginas}
            onAnterior={() => setPaginaActual(p => p - 1)}
            onSiguiente={() => setPaginaActual(p => p + 1)}
            onIrPagina={setPaginaActual}
          />
          </>);
        })()}
      </main>

      <Footer />
    </div>
  );
};

export default MisFavoritosPage;
