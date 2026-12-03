import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const STORAGE_KEY = 'ee_busquedas';
const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const cargar = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
};
const persistir = (lista) => localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));

const TIPOS = ['Casa', 'Departamento', 'Local', 'Terreno', 'Oficina', 'Bodega'];
const inputCls = 'w-full px-4 py-3 bg-white border border-outline-variant rounded-lg font-body text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all';

const Toggle = ({ checked, onChange }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
    <div className="w-11 h-6 bg-outline-variant rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-outline-variant after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-on-tertiary-container" />
  </label>
);

const SearchCard = ({ bus, onDelete, onToggleAlerta, onBuscar }) => (
  <div className="bg-white rounded-xl p-8 border border-outline-variant transition-all hover:border-primary/20" style={SHADOW}>
    <div className="flex justify-between items-start mb-6">
      <div>
        <h3 className="font-headline text-[20px] font-bold text-on-surface mb-1">{bus.nombre}</h3>
        <p className="font-body text-label-sm text-on-surface-variant">
          Creado el {new Date(bus.createdAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>
      <button
        onClick={() => onDelete(bus.id)}
        className="text-on-surface-variant hover:text-error transition-colors p-2 rounded-full hover:bg-error/10"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>

    <div className="flex flex-wrap gap-2 mb-8">
      {bus.tipo && <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[12px] font-medium">{bus.tipo}</span>}
      {bus.operacion && <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[12px] font-medium capitalize">{bus.operacion}</span>}
      {bus.ciudad && <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-[12px] font-medium">{bus.ciudad}</span>}
      {(bus.precioMin || bus.precioMax) && (
        <span className="px-3 py-1 rounded-full text-[12px] font-medium" style={{ background: '#89f5e7', color: '#005049' }}>
          {bus.precioMin ? `$${Number(bus.precioMin).toLocaleString()}` : '0'} – {bus.precioMax ? `$${Number(bus.precioMax).toLocaleString()}` : 'sin límite'}
        </span>
      )}
    </div>

    <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-outline-variant">
      <div className="flex items-center gap-3">
        <Toggle checked={bus.alertas} onChange={() => onToggleAlerta(bus.id)} />
        <span className="font-body text-label-md text-on-surface">
          Alertas {bus.alertas ? 'activas' : 'inactivas'}
        </span>
      </div>
      <button
        onClick={() => onBuscar(bus)}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-body font-bold text-label-md hover:bg-primary/90 transition-all active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Buscar ahora
      </button>
    </div>
  </div>
);

const FORM_VACIO = { nombre: '', tipo: '', operacion: 'venta', ciudad: '', precioMin: '', precioMax: '', alertas: true };

const BusquedasGuardadasPage = () => {
  const navigate = useNavigate();
  const [busquedas, setBusquedas] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(FORM_VACIO);

  useEffect(() => { setBusquedas(cargar()); }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const guardar = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;
    const nueva = { ...form, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    const lista = [nueva, ...busquedas];
    setBusquedas(lista);
    persistir(lista);
    setModal(false);
    setForm(FORM_VACIO);
  };

  const eliminar = (id) => {
    const lista = busquedas.filter((b) => b.id !== id);
    setBusquedas(lista);
    persistir(lista);
  };

  const toggleAlerta = (id) => {
    const lista = busquedas.map((b) => b.id === id ? { ...b, alertas: !b.alertas } : b);
    setBusquedas(lista);
    persistir(lista);
  };

  const buscarAhora = (bus) => {
    const params = new URLSearchParams();
    if (bus.tipo) params.set('tipo', bus.tipo);
    if (bus.operacion) params.set('operacion', bus.operacion);
    if (bus.ciudad) params.set('busqueda', bus.ciudad);
    if (bus.precioMin) params.set('precioMin', bus.precioMin);
    if (bus.precioMax) params.set('precioMax', bus.precioMax);
    navigate(`/propiedades?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-grow max-w-container mx-auto w-full px-4 md:px-10 py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-on-surface-variant font-body text-label-sm mb-3">
              <Link to="/propiedades" className="hover:text-primary transition-colors">Inicio</Link>
              <span>·</span>
              <span>Búsquedas guardadas</span>
            </div>
            <h1 className="font-headline text-[36px] md:text-[44px] font-bold text-on-surface leading-tight mb-2">
              Mis búsquedas guardadas
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-xl">
              Gestiona tus preferencias de búsqueda y configura alertas personalizadas para no perderte ninguna oportunidad.
            </p>
          </div>
          <button
            onClick={() => { setForm(FORM_VACIO); setModal(true); }}
            className="flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-body font-bold text-label-md shadow-lg hover:bg-primary/90 transition-all active:scale-95 flex-shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nueva búsqueda
          </button>
        </div>

        {/* Lista o empty state */}
        {busquedas.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {busquedas.map((b) => (
              <SearchCard
                key={b.id}
                bus={b}
                onDelete={eliminar}
                onToggleAlerta={toggleAlerta}
                onBuscar={buscarAhora}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 rounded-2xl bg-surface-container flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <h2 className="font-headline text-[24px] font-bold text-on-surface mb-4">
              Aún no tienes búsquedas guardadas
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mb-10 max-w-md">
              Comienza a explorar propiedades y guarda tus criterios favoritos para recibir notificaciones al instante.
            </p>
            <button
              onClick={() => { setForm(FORM_VACIO); setModal(true); }}
              className="bg-primary text-white px-10 py-4 rounded-xl font-body font-bold text-label-md hover:bg-primary/90 transition-all active:scale-95"
            >
              Crear primera búsqueda
            </button>
          </div>
        )}
      </main>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ background: 'rgba(11,28,48,0.45)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-8 border-b border-outline-variant flex justify-between items-center">
              <h2 className="font-headline text-[22px] font-bold text-on-surface">Nueva búsqueda guardada</h2>
              <button onClick={() => setModal(false)} className="text-on-surface-variant hover:text-primary transition-colors p-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={guardar} className="p-8 space-y-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Nombre de la búsqueda *</label>
                <input type="text" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required placeholder="Ej: Mi futura casa en la playa" className={inputCls} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Tipo de propiedad</label>
                  <select value={form.tipo} onChange={(e) => set('tipo', e.target.value)} className={`${inputCls} appearance-none`}>
                    <option value="">Cualquier tipo</option>
                    {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Operación</label>
                  <select value={form.operacion} onChange={(e) => set('operacion', e.target.value)} className={`${inputCls} appearance-none`}>
                    <option value="venta">Venta</option>
                    <option value="renta">Renta</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Ciudad o zona</label>
                <div className="relative">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <input type="text" value={form.ciudad} onChange={(e) => set('ciudad', e.target.value)} placeholder="Oaxaca, CDMX, Guadalajara..." className={`${inputCls} pl-10`} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Precio mínimo (MXN)</label>
                  <input type="number" value={form.precioMin} onChange={(e) => set('precioMin', e.target.value)} placeholder="0" className={inputCls} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest">Precio máximo (MXN)</label>
                  <input type="number" value={form.precioMax} onChange={(e) => set('precioMax', e.target.value)} placeholder="Sin límite" className={inputCls} />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-surface-container rounded-xl border border-outline-variant">
                <div>
                  <p className="font-body font-semibold text-label-md text-on-surface">Alertas automáticas</p>
                  <p className="font-body text-label-sm text-on-surface-variant">Recibe un aviso cuando haya nuevas propiedades.</p>
                </div>
                <Toggle checked={form.alertas} onChange={() => set('alertas', !form.alertas)} />
              </div>

              <div className="flex gap-4 pt-2">
                <button type="button" onClick={() => setModal(false)} className="flex-1 px-6 py-4 border border-outline-variant text-on-surface-variant rounded-xl font-body font-semibold text-label-md hover:bg-surface-container transition-all">
                  Cancelar
                </button>
                <button type="submit" disabled={!form.nombre.trim()} className="flex-1 px-6 py-4 bg-primary text-white rounded-xl font-body font-bold text-label-md hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50">
                  Guardar búsqueda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default BusquedasGuardadasPage;
