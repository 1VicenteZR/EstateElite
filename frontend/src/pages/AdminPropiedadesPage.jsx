import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/adminService';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import imgUrl from '../utils/imgUrl';

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const TIPO_LABEL = { casa: 'Casa', departamento: 'Depto', terreno: 'Terreno', local: 'Local' };

const formatPrecio = (precio, operacion) => {
  const n = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(precio);
  return operacion === 'renta' ? `${n}/mes` : n;
};

const AdminPropiedadesPage = () => {
  const navigate = useNavigate();
  const [propiedades, setPropiedades] = useState([]);
  const [total, setTotal]             = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [pagina, setPagina]           = useState(1);
  const [search, setSearch]           = useState('');
  const [filtroTipo, setFiltroTipo]   = useState('');
  const [filtroOp, setFiltroOp]       = useState('');
  const [filtroActivo, setFiltroActivo] = useState('');
  const [cargando, setCargando]       = useState(true);
  const [confirmar, setConfirmar]     = useState(null);
  const [toast, setToast]             = useState('');

  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const params = { page: pagina, limit: 10, search, tipo: filtroTipo, operacion: filtroOp, activo: filtroActivo };
      const data = await adminService.listarPropiedades(params);
      setPropiedades(data.propiedades);
      setTotal(data.total);
      setTotalPaginas(data.totalPaginas);
    } catch { setPropiedades([]); }
    finally { setCargando(false); }
  }, [pagina, search, filtroTipo, filtroOp, filtroActivo]);

  useEffect(() => { cargar(); }, [cargar]);

  const handleToggle = async (p) => {
    try {
      await adminService.togglePropiedad(p.id);
      mostrarToast(p.activo ? 'Propiedad desactivada' : 'Propiedad activada');
      cargar();
    } catch { mostrarToast('Error al cambiar estado'); }
  };

  const handleEliminar = async () => {
    try {
      await adminService.eliminarPropiedad(confirmar.id);
      mostrarToast('Propiedad eliminada');
      setConfirmar(null);
      cargar();
    } catch { mostrarToast('Error al eliminar'); setConfirmar(null); }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-on-surface text-white px-5 py-3 rounded-xl text-[14px] font-semibold shadow-lg">
          {toast}
        </div>
      )}

      {confirmar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-2xl p-6" style={SHADOW}>
            <h3 className="font-headline text-[18px] font-bold text-on-surface mb-2">¿Eliminar propiedad?</h3>
            <p className="text-on-surface-variant text-[14px] mb-6">
              Se desactivará <strong>"{confirmar.titulo}"</strong>. No aparecerá en el catálogo público.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmar(null)} className="flex-1 py-3 border border-outline-variant rounded-lg text-[14px] font-semibold">Cancelar</button>
              <button onClick={handleEliminar} className="flex-1 py-3 bg-error text-white rounded-lg text-[14px] font-semibold">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-grow max-w-container mx-auto w-full px-4 md:px-10 py-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-headline text-[28px] font-bold text-on-surface">Gestión de propiedades</h1>
            <p className="text-on-surface-variant text-[14px] mt-1">{total} propiedad{total !== 1 ? 'es' : ''} en total</p>
          </div>
          <button onClick={() => navigate('/agente/propiedades/nueva')} className="flex items-center gap-2 bg-primary text-white font-semibold text-[14px] px-5 py-3 rounded-lg hover:opacity-90 transition-opacity self-start md:self-auto">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Nueva propiedad
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl border border-outline-variant p-4 mb-6 flex flex-wrap gap-3" style={SHADOW}>
          <div className="flex-1 min-w-[200px] relative">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPagina(1); }} placeholder="Buscar por título, ciudad o colonia..." className="w-full pl-9 pr-4 py-2.5 border border-outline-variant rounded-lg text-[13px] focus:outline-none focus:border-primary" />
          </div>
          <select value={filtroTipo} onChange={(e) => { setFiltroTipo(e.target.value); setPagina(1); }} className="px-4 py-2.5 border border-outline-variant rounded-lg text-[13px] bg-white focus:outline-none focus:border-primary">
            <option value="">Todos los tipos</option>
            <option value="casa">Casa</option>
            <option value="departamento">Departamento</option>
            <option value="terreno">Terreno</option>
            <option value="local">Local</option>
          </select>
          <select value={filtroOp} onChange={(e) => { setFiltroOp(e.target.value); setPagina(1); }} className="px-4 py-2.5 border border-outline-variant rounded-lg text-[13px] bg-white focus:outline-none focus:border-primary">
            <option value="">Venta y renta</option>
            <option value="venta">Venta</option>
            <option value="renta">Renta</option>
          </select>
          <select value={filtroActivo} onChange={(e) => { setFiltroActivo(e.target.value); setPagina(1); }} className="px-4 py-2.5 border border-outline-variant rounded-lg text-[13px] bg-white focus:outline-none focus:border-primary">
            <option value="">Todos los estados</option>
            <option value="true">Activas</option>
            <option value="false">Inactivas</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-xl border border-outline-variant overflow-hidden" style={SHADOW}>
          {cargando ? (
            <div className="p-12 text-center"><div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" /></div>
          ) : propiedades.length === 0 ? (
            <div className="py-16 text-center text-on-surface-variant text-[14px]">No se encontraron propiedades.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface text-on-surface-variant text-[11px] font-bold uppercase tracking-wider">
                    <th className="px-6 py-3">Propiedad</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3">Agente</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {propiedades.map((p) => (
                    <tr key={p.id} className={`hover:bg-surface transition-colors ${!p.activo ? 'opacity-55' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container">
                            {p.imagenes?.[0]
                              ? <img src={imgUrl(p.imagenes[0].url)} alt={p.titulo} className="w-full h-full object-cover" />
                              : <div className="w-full h-full flex items-center justify-center text-outline"><svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg></div>}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[13px] text-on-surface line-clamp-1 max-w-[180px]">{p.titulo}</p>
                            <p className="text-on-surface-variant text-[11px] mt-0.5">{[p.colonia, p.ciudad].filter(Boolean).join(', ')}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <span className="block bg-surface text-on-surface-variant text-[11px] px-2 py-0.5 rounded border border-outline-variant font-medium w-fit">
                            {TIPO_LABEL[p.tipo] || p.tipo}
                          </span>
                          <span className={`block text-[10px] font-bold px-2 py-0.5 rounded-full w-fit ${p.operacion === 'venta' ? 'bg-teal/10 text-teal' : 'bg-secondary/10 text-secondary'}`}>
                            {p.operacion === 'venta' ? 'Venta' : 'Renta'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-teal font-semibold text-[13px]">{formatPrecio(p.precio, p.operacion)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary-container flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
                            {p.agente?.nombre?.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-[13px] text-on-surface">{p.agente?.nombre}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`flex items-center gap-1.5 text-[12px] font-semibold ${p.activo ? 'text-teal' : 'text-on-surface-variant'}`}>
                          <span className={`w-2 h-2 rounded-full ${p.activo ? 'bg-teal' : 'bg-outline'}`} />
                          {p.activo ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {/* Toggle activo */}
                          <button onClick={() => handleToggle(p)} title={p.activo ? 'Desactivar' : 'Activar'}
                            className={`p-2 rounded-lg transition-colors ${p.activo ? 'hover:bg-error/10 text-on-surface-variant hover:text-error' : 'hover:bg-teal/10 text-on-surface-variant hover:text-teal'}`}>
                            {p.activo
                              ? <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                              : <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                          </button>
                          {/* Ver */}
                          <button onClick={() => navigate(`/propiedades/${p.id}`)} title="Ver" className="p-2 hover:bg-surface-container rounded-lg transition-colors text-on-surface-variant">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          </button>
                          {/* Editar */}
                          <button onClick={() => navigate(`/agente/propiedades/${p.id}/editar`)} title="Editar" className="p-2 hover:bg-surface-container rounded-lg transition-colors text-on-surface-variant">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          {/* Eliminar */}
                          <button onClick={() => setConfirmar(p)} title="Eliminar" className="p-2 hover:bg-error/10 rounded-lg transition-colors text-on-surface-variant hover:text-error">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Paginación */}
          {totalPaginas > 1 && (
            <div className="px-6 py-4 border-t border-outline-variant flex items-center justify-between">
              <p className="text-on-surface-variant text-[13px]">Página {pagina} de {totalPaginas}</p>
              <div className="flex gap-2">
                <button onClick={() => setPagina((p) => p - 1)} disabled={pagina <= 1} className="px-4 py-2 border border-outline-variant rounded-lg text-[13px] font-semibold disabled:opacity-40 hover:bg-surface transition-colors">Anterior</button>
                <button onClick={() => setPagina((p) => p + 1)} disabled={pagina >= totalPaginas} className="px-4 py-2 border border-outline-variant rounded-lg text-[13px] font-semibold disabled:opacity-40 hover:bg-surface transition-colors">Siguiente</button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminPropiedadesPage;
