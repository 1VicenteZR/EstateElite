import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { propiedadesService } from '../services/propiedadesService';
import { favoritosService } from '../services/favoritosService';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PropertyCard from '../components/ui/PropertyCard';
import PaginacionIndicador from '../components/ui/PaginacionIndicador';

const TIPOS_OPTS = [
  { value: 'casa', label: 'Casa' },
  { value: 'departamento', label: 'Departamento' },
  { value: 'terreno', label: 'Terreno' },
  { value: 'local', label: 'Local' },
];
const REC_OPTS = ['1', '2', '3', '4+'];
const BAN_OPTS = ['1', '2', '3', '4+'];

const FILTRO_VACIO = {
  operacion: '',
  tipos: [],
  precioMin: '',
  precioMax: '',
  recamaras: '',
  banos: '',
  metrosMin: '',
  metrosMax: '',
};

const PropiedadesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { autenticado } = useAuth();

  const [propiedades, setPropiedades] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [idsFavoritos, setIdsFavoritos] = useState(new Set());

  // Valores aplicados (desde URL)
  const busqueda  = searchParams.get('busqueda') || '';
  const operacion = searchParams.get('operacion') || '';
  const tiposStr  = searchParams.get('tipos') || '';
  const tipos     = tiposStr ? tiposStr.split(',') : [];
  const precioMin = searchParams.get('precioMin') || '';
  const precioMax = searchParams.get('precioMax') || '';
  const recamaras = searchParams.get('recamaras') || '';
  const banos     = searchParams.get('banos') || '';
  const metrosMin = searchParams.get('metrosMin') || '';
  const metrosMax = searchParams.get('metrosMax') || '';
  const pagina    = parseInt(searchParams.get('page') || '1');

  // Input de búsqueda local (no dispara fetch al escribir)
  const [busquedaLocal, setBusquedaLocal] = useState(busqueda);
  useEffect(() => { setBusquedaLocal(busqueda); }, [busqueda]);

  // Estado del drawer
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [borrador, setBorrador] = useState(FILTRO_VACIO);

  // Bloquear scroll del body cuando el drawer está abierto
  useEffect(() => {
    document.body.style.overflow = drawerAbierto ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerAbierto]);

  const abrirDrawer = () => {
    setBorrador({ operacion, tipos: [...tipos], precioMin, precioMax, recamaras, banos, metrosMin, metrosMax });
    setDrawerAbierto(true);
  };

  const cerrarDrawer = () => setDrawerAbierto(false);

  const aplicarFiltros = () => {
    const params = {};
    if (busquedaLocal)         params.busqueda  = busquedaLocal;
    if (borrador.operacion)    params.operacion = borrador.operacion;
    if (borrador.tipos.length) params.tipos     = borrador.tipos.join(',');
    if (borrador.precioMin)    params.precioMin = borrador.precioMin;
    if (borrador.precioMax)    params.precioMax = borrador.precioMax;
    if (borrador.recamaras)    params.recamaras = borrador.recamaras;
    if (borrador.banos)        params.banos     = borrador.banos;
    if (borrador.metrosMin)    params.metrosMin = borrador.metrosMin;
    if (borrador.metrosMax)    params.metrosMax = borrador.metrosMax;
    params.page = '1';
    setSearchParams(params);
    cerrarDrawer();
  };

  // Chips de filtros activos
  const chips = [
    ...(operacion ? [{ key: 'operacion', label: operacion === 'venta' ? 'Venta' : 'Renta' }] : []),
    ...tipos.map((t) => ({ key: `tipo_${t}`, label: TIPOS_OPTS.find((o) => o.value === t)?.label || t })),
    ...(precioMin ? [{ key: 'precioMin', label: `Min $${parseInt(precioMin).toLocaleString()}` }] : []),
    ...(precioMax ? [{ key: 'precioMax', label: `Max $${parseInt(precioMax).toLocaleString()}` }] : []),
    ...(recamaras ? [{ key: 'recamaras', label: `${recamaras} rec.` }] : []),
    ...(banos     ? [{ key: 'banos',     label: `${banos} baños` }]   : []),
    ...(metrosMin ? [{ key: 'metrosMin', label: `Min ${metrosMin} m²` }] : []),
    ...(metrosMax ? [{ key: 'metrosMax', label: `Max ${metrosMax} m²` }] : []),
  ];

  const numFiltros = [operacion, tiposStr, precioMin || precioMax, recamaras, banos, metrosMin || metrosMax]
    .filter(Boolean).length;

  const removerChip = (key) => {
    const params = Object.fromEntries(searchParams.entries());
    if (key === 'operacion') {
      delete params.operacion;
    } else if (key.startsWith('tipo_')) {
      const t = key.replace('tipo_', '');
      const nuevos = tipos.filter((x) => x !== t);
      if (nuevos.length) params.tipos = nuevos.join(',');
      else delete params.tipos;
    } else {
      delete params[key];
    }
    params.page = '1';
    setSearchParams(params);
  };

  const limpiarTodosFiltros = () => {
    const params = {};
    if (busqueda) params.busqueda = busqueda;
    params.page = '1';
    setSearchParams(params);
  };

  // Llamada a la API
  const paramsStr = searchParams.toString();
  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const params = { page: pagina, limit: 6 };
      if (busqueda)  params.busqueda  = busqueda;
      if (operacion) params.operacion = operacion;
      if (tiposStr)  params.tipos     = tiposStr;
      if (precioMin) params.precioMin = precioMin;
      if (precioMax) params.precioMax = precioMax;
      if (recamaras) params.recamaras = recamaras;
      if (banos)     params.banos     = banos;
      if (metrosMin) params.metrosMin = metrosMin;
      if (metrosMax) params.metrosMax = metrosMax;
      const data = await propiedadesService.listar(params);
      setPropiedades(data.propiedades);
      setTotal(data.total);
      setTotalPaginas(data.totalPaginas);
    } catch {
      setPropiedades([]);
    } finally {
      setCargando(false);
    }
  }, [paramsStr]); // eslint-disable-line

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    if (!autenticado) return;
    favoritosService.listarIds().then((d) => setIdsFavoritos(new Set(d.ids))).catch(() => {});
  }, [autenticado]);

  const buscar = (e) => {
    e?.preventDefault();
    const params = Object.fromEntries(searchParams.entries());
    if (busquedaLocal) params.busqueda = busquedaLocal;
    else delete params.busqueda;
    params.page = '1';
    setSearchParams(params);
  };

  const irPagina = (p) => {
    const params = Object.fromEntries(searchParams.entries());
    params.page = String(p);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Barra de búsqueda + chips */}
      <section className="bg-surface-low border-b border-outline-variant py-6">
        <div className="max-w-container mx-auto px-4 md:px-10 space-y-4">

          {/* Fila superior: input + botón filtros */}
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <form onSubmit={buscar} className="relative flex-1 w-full">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                value={busquedaLocal}
                onChange={(e) => setBusquedaLocal(e.target.value)}
                placeholder="Ciudad, colonia o dirección..."
                className="w-full pl-12 pr-4 py-3 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none text-body-md shadow-sm"
              />
            </form>

            <button
              onClick={abrirDrawer}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-outline-variant text-on-surface font-semibold text-[14px] rounded-lg hover:bg-surface-container transition-colors flex-shrink-0 shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
              </svg>
              Filtros
              {numFiltros > 0 && (
                <span className="bg-primary text-on-primary text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                  {numFiltros}
                </span>
              )}
            </button>
          </div>

          {/* Chips + contador de resultados */}
          {(chips.length > 0 || (!cargando && total > 0)) && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 items-center">
                {chips.map((chip) => (
                  <button
                    key={chip.key}
                    onClick={() => removerChip(chip.key)}
                    className="flex items-center gap-1.5 px-3 py-1 bg-surface-high text-on-surface-variant text-[12px] font-medium rounded-full border border-outline-variant hover:border-error hover:text-error transition-colors"
                  >
                    {chip.label}
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                ))}
                {chips.length > 1 && (
                  <button
                    onClick={limpiarTodosFiltros}
                    className="text-[12px] text-on-surface-variant hover:text-error font-medium underline transition-colors"
                  >
                    Limpiar todo
                  </button>
                )}
              </div>
              {!cargando && total > 0 && (
                <p className="text-[14px] font-semibold text-on-surface-variant whitespace-nowrap">
                  {total} {total === 1 ? 'propiedad encontrada' : 'propiedades encontradas'}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Grid de propiedades */}
      <section className="w-full py-12 px-4 md:px-10 flex-grow">
        <div className="max-w-container mx-auto">
          {cargando ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg h-96 animate-pulse border border-outline-variant/30" />
              ))}
            </div>
          ) : propiedades.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
              <div className="w-24 h-24 bg-surface-container rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div>
                <h2 className="font-headline text-headline-lg font-bold text-primary">Sin resultados</h2>
                <p className="text-on-surface-variant font-body text-body-lg max-w-md mx-auto mt-2">
                  No encontramos propiedades que coincidan con los filtros actuales.
                </p>
              </div>
              <button
                onClick={limpiarTodosFiltros}
                className="px-8 py-3 bg-primary text-white font-label-md rounded-lg active:scale-95 transition-transform"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {propiedades.map((p) => (
                  <PropertyCard key={p.id} propiedad={p} esFavorito={idsFavoritos.has(p.id)} />
                ))}
              </div>
              <PaginacionIndicador
                paginaActual={pagina}
                totalPaginas={totalPaginas}
                onAnterior={() => irPagina(pagina - 1)}
                onSiguiente={() => irPagina(pagina + 1)}
                onIrPagina={irPagina}
              />
            </>
          )}
        </div>
      </section>

      <Footer />

      {/* Overlay del drawer */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${
          drawerAbierto ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={cerrarDrawer}
      />

      {/* Drawer de filtros avanzados */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-surface z-[70] flex flex-col shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          drawerAbierto ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-outline-variant">
          <h2 className="font-headline text-headline-md font-bold text-primary">Filtros</h2>
          <button
            onClick={cerrarDrawer}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8" style={{ scrollbarWidth: 'none' }}>

          {/* Operación */}
          <div className="space-y-3">
            <h3 className="text-[12px] font-bold text-primary uppercase tracking-wider">Operación</h3>
            <div className="flex gap-2">
              {['venta', 'renta'].map((op) => (
                <button
                  key={op}
                  onClick={() => setBorrador((b) => ({ ...b, operacion: b.operacion === op ? '' : op }))}
                  className={`flex-1 py-2.5 border rounded text-[14px] font-semibold transition-all ${
                    borrador.operacion === op
                      ? 'bg-on-surface text-white border-on-surface'
                      : 'bg-white border-outline-variant text-on-surface-variant hover:border-on-surface hover:text-on-surface'
                  }`}
                >
                  {op === 'venta' ? 'Venta' : 'Renta'}
                </button>
              ))}
            </div>
          </div>

          {/* Tipo de propiedad */}
          <div className="space-y-3">
            <h3 className="text-[12px] font-bold text-primary uppercase tracking-wider">Tipo de propiedad</h3>
            <div className="grid grid-cols-2 gap-2">
              {TIPOS_OPTS.map(({ value, label }) => {
                const checked = borrador.tipos.includes(value);
                return (
                  <button
                    key={value}
                    onClick={() =>
                      setBorrador((b) => ({
                        ...b,
                        tipos: checked
                          ? b.tipos.filter((t) => t !== value)
                          : [...b.tipos, value],
                      }))
                    }
                    className={`py-2.5 px-3 border rounded text-[14px] font-semibold transition-all text-left ${
                      checked
                        ? 'bg-on-surface text-white border-on-surface'
                        : 'bg-white border-outline-variant text-on-surface-variant hover:border-on-surface hover:text-on-surface'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rango de precio */}
          <div className="space-y-3">
            <h3 className="text-[12px] font-bold text-primary uppercase tracking-wider">Rango de precio</h3>
            <div className="flex gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-[12px] text-on-surface-variant font-medium">Precio mínimo</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[14px]">$</span>
                  <input
                    type="number"
                    min="0"
                    value={borrador.precioMin}
                    onChange={(e) => setBorrador((b) => ({ ...b, precioMin: e.target.value }))}
                    placeholder="0"
                    className="w-full pl-7 pr-3 py-2 border border-outline-variant rounded focus:ring-1 focus:ring-primary outline-none text-[14px]"
                  />
                </div>
              </div>
              <div className="flex-1 space-y-2">
                <label className="text-[12px] text-on-surface-variant font-medium">Precio máximo</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[14px]">$</span>
                  <input
                    type="number"
                    min="0"
                    value={borrador.precioMax}
                    onChange={(e) => setBorrador((b) => ({ ...b, precioMax: e.target.value }))}
                    placeholder="Sin límite"
                    className="w-full pl-7 pr-3 py-2 border border-outline-variant rounded focus:ring-1 focus:ring-primary outline-none text-[14px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Recámaras */}
          <div className="space-y-3">
            <h3 className="text-[12px] font-bold text-primary uppercase tracking-wider">Recámaras</h3>
            <div className="flex gap-2">
              {REC_OPTS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setBorrador((b) => ({ ...b, recamaras: b.recamaras === opt ? '' : opt }))}
                  className={`flex-1 py-2.5 border rounded text-[14px] font-semibold transition-all ${
                    borrador.recamaras === opt
                      ? 'bg-on-surface text-white border-on-surface'
                      : 'bg-white border-outline-variant text-on-surface-variant hover:border-on-surface hover:text-on-surface'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Baños */}
          <div className="space-y-3">
            <h3 className="text-[12px] font-bold text-primary uppercase tracking-wider">Baños</h3>
            <div className="flex gap-2">
              {BAN_OPTS.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setBorrador((b) => ({ ...b, banos: b.banos === opt ? '' : opt }))}
                  className={`flex-1 py-2.5 border rounded text-[14px] font-semibold transition-all ${
                    borrador.banos === opt
                      ? 'bg-on-surface text-white border-on-surface'
                      : 'bg-white border-outline-variant text-on-surface-variant hover:border-on-surface hover:text-on-surface'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Metros cuadrados */}
          <div className="space-y-3">
            <h3 className="text-[12px] font-bold text-primary uppercase tracking-wider">Metros cuadrados</h3>
            <div className="flex gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-[12px] text-on-surface-variant font-medium">Mínimo (m²)</label>
                <input
                  type="number"
                  min="0"
                  value={borrador.metrosMin}
                  onChange={(e) => setBorrador((b) => ({ ...b, metrosMin: e.target.value }))}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:ring-1 focus:ring-primary outline-none text-[14px]"
                />
              </div>
              <div className="flex-1 space-y-2">
                <label className="text-[12px] text-on-surface-variant font-medium">Máximo (m²)</label>
                <input
                  type="number"
                  min="0"
                  value={borrador.metrosMax}
                  onChange={(e) => setBorrador((b) => ({ ...b, metrosMax: e.target.value }))}
                  placeholder="Sin límite"
                  className="w-full px-3 py-2 border border-outline-variant rounded focus:ring-1 focus:ring-primary outline-none text-[14px]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer del drawer */}
        <div className="p-6 border-t border-outline-variant flex gap-3 bg-surface-low">
          <button
            onClick={() => setBorrador(FILTRO_VACIO)}
            className="flex-1 py-3 border border-outline-variant text-on-surface text-[14px] font-semibold rounded hover:bg-surface transition-colors"
          >
            Limpiar
          </button>
          <button
            onClick={aplicarFiltros}
            className="flex-[2] py-3 bg-on-surface text-white text-[14px] font-semibold rounded hover:opacity-90 active:scale-95 transition-all"
          >
            Aplicar filtros
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropiedadesPage;
