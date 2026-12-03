import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { propiedadesService } from '../services/propiedadesService';
import imgUrl from '../utils/imgUrl';

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const formatPrecio = (p) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(p);

const FILAS = [
  { key: 'precio',     label: 'Precio',          fmt: (v) => v ? formatPrecio(v) : '-',            mejor: 'min' },
  { key: 'tipo',       label: 'Tipo',             fmt: (v) => v || '-',                              mejor: null  },
  { key: 'operacion',  label: 'Operación',        fmt: (v) => v ? v.charAt(0).toUpperCase() + v.slice(1) : '-', mejor: null },
  { key: 'ciudad',     label: 'Ciudad',           fmt: (v) => v || '-',                              mejor: null  },
  { key: 'm2',         label: 'Superficie',       fmt: (v) => v ? `${v} m²` : '-',                  mejor: 'max' },
  { key: 'recamaras',  label: 'Recámaras',        fmt: (v) => v != null ? String(v) : '-',          mejor: 'max' },
  { key: 'banos',      label: 'Baños',            fmt: (v) => v != null ? String(v) : '-',          mejor: 'max' },
  { key: 'estado',     label: 'Estado',           fmt: (v) => ESTADO_LABEL[v] || v || '-',          mejor: null  },
];

const ESTADO_LABEL = { disponible: 'Disponible', en_proceso: 'En proceso', vendida: 'Vendida', reservada: 'Reservada' };

const mejorValor = (props, key, tipo) => {
  if (!tipo) return null;
  const vals = props.filter(Boolean).map((p) => Number(p[key])).filter((v) => !isNaN(v) && v > 0);
  if (vals.length < 2) return null;
  return tipo === 'min' ? Math.min(...vals) : Math.max(...vals);
};

const esMejor = (prop, key, tipo, mejor) => {
  if (!prop || mejor == null || !tipo) return false;
  const val = Number(prop[key]);
  return !isNaN(val) && val === mejor;
};

const SlotVacio = ({ onAgregar }) => (
  <div
    onClick={onAgregar}
    className="border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center p-8 bg-surface-container min-h-[260px] hover:bg-surface-container-high transition-colors group cursor-pointer"
  >
    <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
      <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    </div>
    <span className="font-body text-label-md text-on-surface-variant uppercase tracking-widest mb-4">Slot vacío</span>
    <span className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-body font-bold text-label-md shadow-md">
      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      Agregar propiedad
    </span>
  </div>
);

const PropSlot = ({ prop, onQuitar }) => {
  const foto = prop.fotos?.[0];
  return (
    <div className="bg-white rounded-xl border border-outline-variant overflow-hidden relative group" style={SHADOW}>
      <div className="relative h-44 overflow-hidden bg-surface-container">
        {foto
          ? <img src={imgUrl(foto)} alt={prop.titulo} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          : <div className="w-full h-full flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>
        }
        <button
          onClick={onQuitar}
          className="absolute top-3 right-3 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center text-error hover:bg-error hover:text-white transition-all shadow-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-5">
        <h3 className="font-headline text-[16px] font-bold text-on-surface mb-1 truncate">{prop.titulo}</h3>
        <p className="font-headline text-[18px] font-bold" style={{ color: '#682c00' }}>{formatPrecio(prop.precio)}</p>
      </div>
    </div>
  );
};

const BusquedaModal = ({ onClose, onAgregar, yaAgregados }) => {
  const [query, setQuery] = useState('');
  const [resultados, setResultados] = useState([]);
  const [buscando, setBuscando] = useState(false);

  const buscar = useCallback(async () => {
    if (!query.trim()) return;
    setBuscando(true);
    try {
      const data = await propiedadesService.listar({ busqueda: query, limit: 6 });
      const arr = Array.isArray(data) ? data : (data?.propiedades || []);
      setResultados(arr);
    } catch {
      setResultados([]);
    } finally {
      setBuscando(false);
    }
  }, [query]);

  const handleKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); buscar(); } };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ background: 'rgba(11,28,48,0.45)', backdropFilter: 'blur(4px)' }}>
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center">
          <h2 className="font-headline text-[20px] font-bold text-on-surface">Buscar propiedad</h2>
          <button onClick={onClose} className="text-on-surface-variant hover:text-primary transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6">
          <div className="flex gap-3 mb-6">
            <div className="flex-1 relative">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Nombre, ciudad o tipo de propiedad..."
                className="w-full pl-10 pr-4 py-4 rounded-xl border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none font-body text-body-md"
                autoFocus
              />
            </div>
            <button
              onClick={buscar}
              disabled={buscando || !query.trim()}
              className="px-6 py-3 bg-primary text-white rounded-xl font-body font-bold text-label-md hover:bg-primary/90 transition-all disabled:opacity-50"
            >
              {buscando ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin block" /> : 'Buscar'}
            </button>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {resultados.length === 0 && !buscando && (
              <p className="text-center text-on-surface-variant font-body text-body-md py-8">
                {query.trim() ? 'No se encontraron propiedades.' : 'Escribe algo para buscar propiedades.'}
              </p>
            )}
            {resultados.map((prop) => {
              const yaEsta = yaAgregados.some((p) => p?.id === prop.id);
              const foto = prop.fotos?.[0];
              return (
                <div
                  key={prop.id}
                  className="flex gap-4 p-4 rounded-xl hover:bg-surface-container transition-colors border border-transparent hover:border-outline-variant"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container">
                    {foto
                      ? <img src={imgUrl(foto)} alt={prop.titulo} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" /></svg></div>
                    }
                  </div>
                  <div className="flex-grow min-w-0">
                    <h4 className="font-body font-semibold text-[14px] text-on-surface mb-1 truncate">{prop.titulo}</h4>
                    <p className="font-body text-[12px] text-on-surface-variant mb-1">{prop.ciudad || 'México'}</p>
                    <p className="font-body font-bold text-[14px]" style={{ color: '#682c00' }}>{formatPrecio(prop.precio)}</p>
                  </div>
                  <button
                    onClick={() => { if (!yaEsta) { onAgregar(prop); onClose(); } }}
                    disabled={yaEsta}
                    className={`self-center p-2 rounded-full transition-all ${yaEsta ? 'bg-surface-container text-outline cursor-not-allowed' : 'bg-primary/10 text-primary hover:bg-primary hover:text-white'}`}
                  >
                    {yaEsta
                      ? <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      : <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    }
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const ComparadorPage = () => {
  const [props, setProps] = useState([null, null, null]);
  const [modalSlot, setModalSlot] = useState(null);

  const agregar = (prop) => {
    if (modalSlot == null) return;
    setProps((prev) => { const n = [...prev]; n[modalSlot] = prop; return n; });
  };

  const quitar = (idx) => {
    setProps((prev) => { const n = [...prev]; n[idx] = null; return n; });
  };

  const filled = props.filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-grow max-w-container mx-auto w-full px-4 md:px-10 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 text-on-surface-variant font-body text-label-sm mb-3">
            <Link to="/propiedades" className="hover:text-primary transition-colors">Inicio</Link>
            <span>·</span>
            <span>Comparar propiedades</span>
          </div>
          <h1 className="font-headline text-[36px] md:text-[44px] font-bold text-on-surface leading-tight mb-3">
            Compara propiedades
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            Analiza y compara hasta tres propiedades lado a lado para encontrar la que mejor se adapta a tu estilo de vida y objetivos de inversión.
          </p>
        </div>

        {/* Slots */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {props.map((prop, idx) =>
            prop
              ? <PropSlot key={idx} prop={prop} onQuitar={() => quitar(idx)} />
              : <SlotVacio key={idx} onAgregar={() => setModalSlot(idx)} />
          )}
        </section>

        {/* Tabla */}
        {filled.length > 0 && (
          <section className="bg-white rounded-xl border border-outline-variant overflow-hidden" style={SHADOW}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-surface-container text-left">
                    <th className="p-5 font-body text-label-md text-on-surface-variant border-b border-outline-variant w-1/4">Características</th>
                    {props.map((prop, idx) => (
                      <th key={idx} className="p-5 font-headline text-[16px] font-bold text-on-surface border-b border-outline-variant w-1/4">
                        {prop ? prop.titulo : <span className="font-body text-label-md text-outline italic font-normal">Slot vacío</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {FILAS.map(({ key, label, fmt, mejor: tipoMejor }, fi) => {
                    const mejorVal = mejorValor(props, key, tipoMejor);
                    return (
                      <tr key={key} className={fi % 2 === 0 ? 'bg-white' : 'bg-surface'}>
                        <td className="p-5 font-body text-label-md text-on-surface-variant">{label}</td>
                        {props.map((prop, idx) => {
                          const esBueno = esMejor(prop, key, tipoMejor, mejorVal);
                          return (
                            <td key={idx} className={`p-5 font-body text-body-md ${esBueno ? 'font-bold text-on-surface bg-surface-container' : 'text-on-surface'}`}>
                              {prop ? fmt(prop[key]) : <span className="text-outline">-</span>}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="p-5 border-t border-outline-variant bg-surface-container" />
                    {props.map((prop, idx) => (
                      <td key={idx} className="p-5 border-t border-outline-variant bg-surface-container">
                        {prop
                          ? <Link to={`/propiedades/${prop.id}`} className="block w-full py-3 text-center bg-primary text-white rounded-lg font-body font-bold text-label-md hover:bg-primary/90 transition-all active:scale-95">
                              Ver detalle
                            </Link>
                          : <span className="block text-center font-body text-label-sm text-outline italic">Agrega una propiedad</span>
                        }
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        )}

        {filled.length === 0 && (
          <div className="text-center py-8 text-on-surface-variant font-body text-body-md">
            Agrega al menos una propiedad para ver la comparativa.
          </div>
        )}
      </main>

      {modalSlot !== null && (
        <BusquedaModal
          onClose={() => setModalSlot(null)}
          onAgregar={agregar}
          yaAgregados={props}
        />
      )}

      <Footer />
    </div>
  );
};

export default ComparadorPage;
