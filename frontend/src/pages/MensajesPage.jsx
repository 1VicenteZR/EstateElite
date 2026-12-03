import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajesService } from '../services/mensajesService';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const formatTiempo = (fecha) => {
  if (!fecha) return '';
  const ahora = new Date();
  const d = new Date(fecha);
  const diff = Math.floor((ahora - d) / 1000);
  if (diff < 60) return 'Ahora';
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)}h`;
  const ayer = new Date(ahora); ayer.setDate(ayer.getDate() - 1);
  if (d.toDateString() === ayer.toDateString()) return 'Ayer';
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
};

const formatFecha = (fecha) => {
  if (!fecha) return '';
  const d = new Date(fecha);
  const ahora = new Date();
  if (d.toDateString() === ahora.toDateString()) return 'Hoy';
  const ayer = new Date(ahora); ayer.setDate(ayer.getDate() - 1);
  if (d.toDateString() === ayer.toDateString()) return 'Ayer';
  return d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
};

const formatHora = (fecha) => {
  if (!fecha) return '';
  return new Date(fecha).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
};

const agruparPorFecha = (mensajes) => {
  const grupos = [];
  let fechaActual = null;
  for (const msg of mensajes) {
    const fecha = new Date(msg.created_at).toDateString();
    if (fecha !== fechaActual) {
      fechaActual = fecha;
      grupos.push({ tipo: 'fecha', fecha: msg.created_at });
    }
    grupos.push({ tipo: 'mensaje', ...msg });
  }
  return grupos;
};

import imgUrl from '../utils/imgUrl';

const AvatarLetra = ({ nombre, className = '' }) => (
  <div className={`bg-primary-container flex items-center justify-center text-white font-headline font-bold ${className}`}>
    {nombre?.charAt(0)?.toUpperCase() || '?'}
  </div>
);

const MensajesPage = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [conversaciones, setConversaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [activa, setActiva] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [cargandoMsgs, setCargandoMsgs] = useState(false);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [filtro, setFiltro] = useState('todos');
  const chatRef = useRef(null);
  const inputRef = useRef(null);

  const esComprador = usuario?.rol === 'comprador';

  useEffect(() => {
    mensajesService.listarConversaciones()
      .then((d) => setConversaciones(d.conversaciones || []))
      .catch(() => setConversaciones([]))
      .finally(() => setCargando(false));
  }, []);

  const seleccionarConversacion = async (conv) => {
    if (activa?.id === conv.id) return;
    setActiva(conv);
    setMensajes([]);
    setCargandoMsgs(true);
    try {
      const data = await mensajesService.obtenerMensajes(conv.id);
      setMensajes(data.mensajes || []);
      setConversaciones((prev) =>
        prev.map((c) => c.id === conv.id ? { ...c, no_leidos_agente: 0 } : c)
      );
    } catch {
      setMensajes([]);
    } finally {
      setCargandoMsgs(false);
    }
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [mensajes]);

  const enviarMensaje = async () => {
    const txt = texto.trim();
    if (!txt || !activa || enviando) return;
    setEnviando(true);
    setTexto('');
    try {
      const data = await mensajesService.enviar(activa.id, txt);
      setMensajes((prev) => [...prev, data.mensaje]);
      setConversaciones((prev) =>
        prev.map((c) => c.id === activa.id ? { ...c, ultimo_mensaje: txt } : c)
      );
    } catch {
      setTexto(txt);
    } finally {
      setEnviando(false);
      inputRef.current?.focus();
    }
  };

  const conversacionesFiltradas = conversaciones.filter((c) => {
    const noLeidos = esComprador ? c.no_leidos_comprador : c.no_leidos_agente;
    if (filtro === 'no-leidos') return noLeidos > 0;
    return true;
  });

  const gruposMensajes = agruparPorFecha(mensajes);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-grow w-full max-w-container mx-auto px-4 md:px-10 py-12">

        {/* Encabezado */}
        <div className="mb-10">
          <h1 className="font-headline text-headline-xl text-on-surface">Mensajes</h1>
          <p className="font-body text-body-lg text-on-surface-variant mt-1">
            {cargando ? 'Cargando...' : `${conversaciones.length} conversación${conversaciones.length !== 1 ? 'es' : ''} activa${conversaciones.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Panel izquierdo — lista de conversaciones */}
          <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-xl border border-outline-variant overflow-hidden flex flex-col h-[700px]">

            {/* Filtros */}
            <div className="p-4 border-b border-outline-variant flex gap-2 items-center flex-shrink-0">
              {[
                { key: 'todos', label: 'Todos' },
                { key: 'no-leidos', label: 'No leídos' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFiltro(key)}
                  className={`px-4 py-1.5 rounded-full font-body font-semibold text-label-sm transition-colors ${
                    filtro === key
                      ? 'bg-primary text-white'
                      : 'bg-surface-container text-on-surface hover:bg-surface-high'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Lista */}
            <div className="flex-1 overflow-y-auto">
              {cargando && (
                <div className="flex items-center justify-center h-40">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {!cargando && conversacionesFiltradas.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center px-8">
                  <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {filtro === 'no-leidos' ? 'Sin mensajes nuevos' : 'Aún no tienes mensajes'}
                  </p>
                </div>
              )}

              {conversacionesFiltradas.map((conv) => {
                const imagen   = imgUrl(conv.propiedad?.imagenes?.[0]?.url);
                const noLeidos = esComprador ? conv.no_leidos_comprador : conv.no_leidos_agente;
                const contacto = esComprador ? conv.agente : conv.comprador;
                const esActiva = activa?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    onClick={() => seleccionarConversacion(conv)}
                    className={`w-full p-4 border-b border-outline-variant cursor-pointer transition-colors flex gap-4 text-left ${
                      esActiva
                        ? 'bg-surface-container-high'
                        : noLeidos > 0
                        ? 'bg-surface-low hover:bg-surface-container-high'
                        : 'hover:bg-surface-low'
                    }`}
                  >
                    {/* Miniatura propiedad */}
                    <div className="relative flex-shrink-0">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-surface-container">
                        {imagen ? (
                          <img src={imagen} alt={conv.propiedad?.titulo} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-outline-variant">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      {noLeidos > 0 && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-teal rounded-full flex items-center justify-center border-2 border-white">
                          <span className="text-[10px] font-bold text-white leading-none">{noLeidos}</span>
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-0.5">
                        <p className="font-body font-semibold text-label-md text-primary truncate max-w-[60%]">
                          {conv.propiedad?.titulo || 'Sin título'}
                        </p>
                        <span className={`text-[11px] font-semibold uppercase flex-shrink-0 ml-2 ${noLeidos > 0 ? 'text-teal' : 'text-on-surface-variant'}`}>
                          {formatTiempo(conv.updated_at)}
                        </span>
                      </div>
                      <p className={`font-body text-body-md truncate mb-0.5 ${noLeidos > 0 ? 'font-semibold text-on-surface' : 'text-on-surface'}`}>
                        {contacto?.nombre}
                      </p>
                      <p className="font-body text-body-md text-on-surface-variant truncate text-sm">
                        {conv.ultimo_mensaje || 'Nueva conversación'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Panel derecho — chat */}
          <div className="hidden lg:flex lg:col-span-7 xl:col-span-8 bg-white rounded-xl border border-outline-variant flex-col h-[700px]">

            {!activa ? (
              /* Estado vacío panel derecho */
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h2 className="font-headline text-headline-md text-on-surface mb-2">Selecciona una conversación</h2>
                <p className="font-body text-body-md text-on-surface-variant max-w-xs">
                  Elige una conversación de la lista para ver los mensajes.
                </p>
              </div>
            ) : (
              <>
                {/* Header del chat */}
                {(() => {
                  const contacto = esComprador ? activa.agente : activa.comprador;
                  return (
                    <div className="p-6 border-b border-outline-variant flex items-center justify-between flex-shrink-0">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full overflow-hidden border border-outline-variant bg-primary-container">
                          {contacto?.avatar ? (
                            <img src={imgUrl(contacto.avatar)} alt={contacto.nombre} className="w-full h-full object-cover" />
                          ) : (
                            <AvatarLetra nombre={contacto?.nombre} className="w-full h-full rounded-full text-lg" />
                          )}
                        </div>
                        <div>
                          <h2 className="font-headline text-headline-md text-on-surface leading-tight">{contacto?.nombre}</h2>
                          <p className="font-body text-label-sm text-on-surface-variant">
                            {esComprador ? 'Asesor Inmobiliario' : 'Interesado en'}{' '}
                            {!esComprador && <span className="font-semibold text-primary">{activa.propiedad?.titulo}</span>}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Barra de contexto: propiedad */}
                <div className="px-6 py-4 border-b border-outline-variant bg-surface-low flex items-center gap-4 flex-shrink-0">
                  <div className="w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container">
                    {activa.propiedad?.imagenes?.[0]?.url ? (
                      <img src={imgUrl(activa.propiedad.imagenes[0].url)} alt={activa.propiedad.titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline-variant">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="font-headline font-semibold text-on-surface truncate">{activa.propiedad?.titulo}</p>
                    <p className="font-body text-label-sm text-on-surface-variant">
                      {activa.propiedad?.precio
                        ? Number(activa.propiedad.precio).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0 })
                        : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/propiedades/${activa.propiedad_id}`)}
                    className="flex-shrink-0 flex items-center gap-1.5 bg-primary text-white font-body font-semibold text-label-sm px-4 py-2 rounded-full hover:bg-primary-container transition-colors"
                  >
                    Ver propiedad
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                </div>

                {/* Cuerpo de mensajes */}
                <div ref={chatRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 bg-[#f8fafc]">
                  {cargandoMsgs && (
                    <div className="flex justify-center items-center h-full">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}

                  {!cargandoMsgs && gruposMensajes.map((item, i) => {
                    if (item.tipo === 'fecha') {
                      return (
                        <div key={`f-${i}`} className="flex justify-center my-2">
                          <span className="bg-white border border-outline-variant px-3 py-1 rounded-full font-body text-[11px] font-semibold text-on-surface-variant uppercase shadow-sm">
                            {formatFecha(item.fecha)}
                          </span>
                        </div>
                      );
                    }

                    const esMio = item.remitente_id === usuario?.id;
                    return (
                      <div key={item.id} className={`flex flex-col max-w-[80%] ${esMio ? 'self-end items-end' : 'self-start items-start'}`}>
                        {!esMio && (
                          <p className="font-body text-label-sm text-on-surface-variant mb-1 px-1">
                            {item.remitente?.nombre}
                          </p>
                        )}
                        <div className={`px-4 py-3 rounded-2xl shadow-sm ${
                          esMio
                            ? 'bg-primary text-white rounded-br-none'
                            : 'bg-white text-on-surface border border-outline-variant rounded-bl-none'
                        }`}>
                          <p className="font-body text-body-md leading-relaxed">{item.contenido}</p>
                          <p className={`text-[10px] mt-1 ${esMio ? 'text-right text-white/70' : 'text-right text-on-surface-variant'}`}>
                            {formatHora(item.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Input */}
                <div className="p-4 border-t border-outline-variant bg-white flex-shrink-0">
                  <div className="flex items-center gap-3 bg-surface-low px-3 py-2 rounded-full border border-outline-variant">
                    <input
                      ref={inputRef}
                      type="text"
                      value={texto}
                      onChange={(e) => setTexto(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && enviarMensaje()}
                      placeholder="Escribe un mensaje..."
                      className="flex-1 bg-transparent border-none focus:ring-0 font-body text-body-md text-on-surface placeholder:text-on-surface-variant outline-none px-1"
                    />
                    <button
                      onClick={enviarMensaje}
                      disabled={!texto.trim() || enviando}
                      className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-container transition-colors active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Panel móvil: solo lista (al pulsar una conversación → ruta individual) */}
        <div className="lg:hidden mt-4">
          <p className="font-body text-label-sm text-on-surface-variant text-center">
            Pulsa una conversación para ver los mensajes.
          </p>
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default MensajesPage;
