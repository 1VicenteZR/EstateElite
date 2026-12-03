import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { propiedadesService } from '../services/propiedadesService';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PaginacionIndicador from '../components/ui/PaginacionIndicador';
import imgUrl from '../utils/imgUrl';

const LIMITE = 8;

const TIPO_LABEL = { casa: 'Casa', departamento: 'Depto', terreno: 'Terreno', local: 'Local' };
const OP_LABEL   = { venta: 'En Venta', renta: 'En Renta' };

const formatPrecio = (p) =>
  Number(p).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 });

const ModalEliminar = ({ propiedad, onConfirmar, onCancelar, eliminando }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
    <div className="bg-white rounded-xl shadow-card-hover p-6 max-w-sm w-full">
      <h3 className="font-headline text-headline-md text-on-surface mb-2">¿Eliminar propiedad?</h3>
      <p className="font-body text-body-md text-on-surface-variant mb-6">
        Se eliminará <span className="font-semibold text-on-surface">"{propiedad.titulo}"</span>. Esta acción no se puede deshacer.
      </p>
      <div className="flex gap-3">
        <button
          onClick={onCancelar}
          className="flex-1 py-3 border-2 border-outline-variant rounded-lg font-body font-semibold text-label-md text-on-surface hover:bg-surface-container transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={onConfirmar}
          disabled={eliminando}
          className="flex-1 py-3 bg-error text-white rounded-lg font-body font-semibold text-label-md hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
        </button>
      </div>
    </div>
  </div>
);

const MisPropiedadesPage = () => {
  const navigate = useNavigate();
  const [propiedades, setPropiedades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [aEliminar, setAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);

  const cargar = async () => {
    try {
      const data = await propiedadesService.misPropiedades();
      setPropiedades(data.propiedades);
    } catch {
      setPropiedades([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const handleToggle = async (p) => {
    setToggling(p.id);
    try {
      const res = await propiedadesService.toggleActivo(p.id);
      setPropiedades((prev) => prev.map((x) => x.id === p.id ? { ...x, activo: res.activo } : x));
    } finally {
      setToggling(null);
    }
  };

  const confirmarEliminar = async () => {
    setEliminando(true);
    try {
      await propiedadesService.eliminar(aEliminar.id);
      setPropiedades((prev) => {
        const siguiente = prev.filter((p) => p.id !== aEliminar.id);
        const totalPags = Math.ceil(siguiente.length / LIMITE);
        if (paginaActual > totalPags && totalPags > 0) setPaginaActual(totalPags);
        return siguiente;
      });
      setAEliminar(null);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-grow w-full max-w-container mx-auto px-4 md:px-10 py-12">

        {/* Header */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">Mis propiedades</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              {cargando ? 'Cargando...' : `${propiedades.length} propiedad${propiedades.length !== 1 ? 'es' : ''} publicada${propiedades.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <button
            onClick={() => navigate('/agente/propiedades/nueva')}
            className="flex items-center gap-2 bg-primary text-white font-body font-semibold text-label-md px-8 py-4 rounded-lg hover:bg-primary-container transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nueva propiedad
          </button>
        </section>

        {/* Skeleton */}
        {cargando && (
          <div className="bg-white rounded-xl border border-outline-variant overflow-hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-outline-variant animate-pulse">
                <div className="w-15 h-15 rounded-lg bg-surface-container flex-shrink-0" style={{width:60,height:60}} />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-surface-container rounded w-48" />
                  <div className="h-3 bg-surface-container rounded w-32" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Estado vacío */}
        {!cargando && propiedades.length === 0 && (
          <section className="flex flex-col items-center justify-center py-24 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-24 h-24 text-outline-variant mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
            <h2 className="font-headline text-headline-md text-on-surface mb-2">Aún no tienes propiedades publicadas</h2>
            <p className="font-body text-body-md text-on-surface-variant mb-8 max-w-md">
              Comienza a publicar tus propiedades para que miles de personas puedan verlas.
            </p>
            <button
              onClick={() => navigate('/agente/propiedades/nueva')}
              className="bg-primary text-white font-body font-semibold text-label-md px-8 py-4 rounded-lg hover:bg-primary-container transition-colors"
            >
              Publicar mi primera propiedad
            </button>
          </section>
        )}

        {/* Tabla */}
        {!cargando && propiedades.length > 0 && (() => {
          const totalPaginas = Math.ceil(propiedades.length / LIMITE);
          const inicio = (paginaActual - 1) * LIMITE;
          const pagina = propiedades.slice(inicio, inicio + LIMITE);
          return (<>
          <section className="bg-white rounded-xl border border-outline-variant overflow-hidden shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    {['Propiedad', 'Precio', 'Tipo', 'Operación', 'Estado', 'Visible', 'Acciones'].map((h) => (
                      <th key={h} className={`px-6 py-4 font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest ${h === 'Acciones' ? 'text-right' : ''}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {pagina.map((p) => {
                    const imagen = imgUrl(p.imagenes?.[0]?.url);
                    const activa = p.activo;
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-surface transition-colors cursor-pointer"
                        onClick={() => navigate(`/propiedades/${p.id}`)}
                      >
                        {/* Propiedad */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-[60px] h-[60px] rounded-lg overflow-hidden flex-shrink-0 bg-surface-container border border-outline-variant/50">
                              {imagen ? (
                                <img src={imagen} alt={p.titulo} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-outline-variant">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-body font-semibold text-label-md text-on-surface">{p.titulo}</p>
                              <p className="font-body text-[12px] text-on-surface-variant mt-0.5">
                                {[p.colonia, p.ciudad].filter(Boolean).join(', ')}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Precio */}
                        <td className="px-6 py-4">
                          <p className="font-body font-bold text-label-md text-teal">{formatPrecio(p.precio)}</p>
                        </td>

                        {/* Tipo */}
                        <td className="px-6 py-4">
                          <span className="font-body text-[12px] text-on-surface-variant">
                            {TIPO_LABEL[p.tipo] || p.tipo}
                          </span>
                        </td>

                        {/* Operación */}
                        <td className="px-6 py-4">
                          <span className={`font-body text-[12px] font-semibold ${
                            p.operacion === 'venta' ? 'text-teal' : 'text-secondary'
                          }`}>
                            {OP_LABEL[p.operacion]}
                          </span>
                        </td>

                        {/* Estado */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${activa ? 'bg-teal' : 'bg-outline'}`} />
                            <span className={`font-body text-[12px] ${activa ? 'text-on-surface' : 'text-outline'}`}>
                              {activa ? 'Activa' : 'Inactiva'}
                            </span>
                          </div>
                        </td>

                        {/* Toggle visible */}
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleToggle(p)}
                            disabled={toggling === p.id}
                            title={activa ? 'Desactivar (ocultar del catálogo)' : 'Activar (mostrar en catálogo)'}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none disabled:opacity-50 ${activa ? 'bg-teal' : 'bg-outline'}`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${activa ? 'translate-x-6' : 'translate-x-1'}`} />
                          </button>
                        </td>

                        {/* Acciones */}
                        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => navigate(`/agente/propiedades/${p.id}/editar`)}
                              className="p-2 hover:bg-surface-container rounded-lg transition-colors text-on-surface-variant hover:text-primary"
                              title="Editar"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setAEliminar(p)}
                              className="p-2 hover:bg-error-container rounded-lg transition-colors text-on-surface-variant hover:text-error"
                              title="Eliminar"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer tabla */}
            <div className="px-6 py-4 bg-surface-container border-t border-outline-variant flex justify-between items-center">
              <p className="font-body text-[12px] text-on-surface-variant">
                Mostrando {inicio + 1}–{Math.min(inicio + LIMITE, propiedades.length)} de {propiedades.length} propiedad{propiedades.length !== 1 ? 'es' : ''}
              </p>
            </div>
          </section>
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

      {aEliminar && (
        <ModalEliminar
          propiedad={aEliminar}
          onConfirmar={confirmarEliminar}
          onCancelar={() => setAEliminar(null)}
          eliminando={eliminando}
        />
      )}
    </div>
  );
};

export default MisPropiedadesPage;
