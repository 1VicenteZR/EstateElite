import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { propiedadesService } from '../services/propiedadesService';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const TIPOS = ['casa', 'departamento', 'terreno', 'local'];
const TIPO_LABEL = { casa: 'Casa', departamento: 'Departamento', terreno: 'Terreno', local: 'Local' };

const campo = 'flex flex-col gap-2';
const label = 'font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest';
const inputBase =
  'w-full px-4 py-3 bg-white border border-outline-variant rounded-lg font-body text-body-md text-on-surface placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all';

const NuevaPropiedadPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const fileInputRef = useRef(null);
  const [cargandoProp, setCargandoProp] = useState(esEdicion);
  const [imagenesExistentes, setImagenesExistentes] = useState([]);

  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    tipo: '',
    operacion: '',
    precio: '',
    direccion: '',
    colonia: '',
    ciudad: '',
    latitud: '',
    longitud: '',
    metros_cuadrados: '',
    recamaras: '',
    banos: '',
    estacionamientos: '',
    estado: 'disponible',
  });

  // { file, preview, etiqueta }
  const [archivos, setArchivos] = useState([]);
  const [errores, setErrores] = useState({});
  const [publicando, setPublicando] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const set = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: '' }));
  };

  const agregarArchivos = (files) => {
    const nuevos = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, 10 - archivos.length)
      .map((f, i) => ({
        file: f,
        preview: URL.createObjectURL(f),
        etiqueta: archivos.length === 0 && i === 0 ? 'portada' : '',
      }));
    setArchivos((prev) => [...prev, ...nuevos].slice(0, 10));
  };

  const eliminarImagenExistente = async (imagenId) => {
    try {
      await propiedadesService.eliminarImagen(id, imagenId);
      setImagenesExistentes((prev) => prev.filter((img) => img.id !== imagenId));
    } catch {
      // Si falla silenciosamente, la imagen se mantiene en la lista
    }
  };

  // Cargar datos si estamos en modo edición
  useEffect(() => {
    if (!esEdicion) return;
    propiedadesService.obtener(id)
      .then(({ propiedad: p }) => {
        setForm({
          titulo: p.titulo || '',
          descripcion: p.descripcion || '',
          tipo: p.tipo || '',
          operacion: p.operacion || '',
          precio: p.precio || '',
          direccion: p.direccion || '',
          colonia: p.colonia || '',
          ciudad: p.ciudad || '',
          latitud: p.latitud || '',
          longitud: p.longitud || '',
          metros_cuadrados: p.metros_cuadrados || '',
          recamaras: p.recamaras || '',
          banos: p.banos || '',
          estacionamientos: p.estacionamientos || '',
          estado: p.estado || 'disponible',
        });
        setImagenesExistentes(p.imagenes || []);
      })
      .catch(() => navigate('/agente/propiedades'))
      .finally(() => setCargandoProp(false));
  }, [id, esEdicion, navigate]);

  const setEtiqueta = (idx, valor) => {
    setArchivos((prev) => prev.map((a, i) => i === idx ? { ...a, etiqueta: valor } : a));
  };

  const eliminarArchivo = (idx) => {
    setArchivos((prev) => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    agregarArchivos(e.dataTransfer.files);
  };

  const validar = () => {
    const e = {};
    if (!form.titulo.trim()) e.titulo = 'El título es requerido';
    if (!form.tipo) e.tipo = 'Selecciona un tipo';
    if (!form.operacion) e.operacion = 'Selecciona una operación';
    if (!form.precio || Number(form.precio) <= 0) e.precio = 'Ingresa un precio válido';
    if (!form.ciudad.trim()) e.ciudad = 'La ciudad es requerida';
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const publicar = async (e) => {
    e.preventDefault();
    if (!validar()) return;
    setPublicando(true);
    try {
      const payload = {
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        tipo: form.tipo,
        operacion: form.operacion,
        precio: Number(form.precio),
        direccion: form.direccion.trim(),
        colonia: form.colonia.trim(),
        ciudad: form.ciudad.trim(),
        latitud: form.latitud ? Number(form.latitud) : null,
        longitud: form.longitud ? Number(form.longitud) : null,
        metros_cuadrados: form.metros_cuadrados ? Number(form.metros_cuadrados) : null,
        recamaras: form.recamaras ? Number(form.recamaras) : null,
        banos: form.banos ? Number(form.banos) : null,
        estacionamientos: form.estacionamientos ? Number(form.estacionamientos) : null,
        estado: form.estado || 'disponible',
      };

      let propiedadId;
      if (esEdicion) {
        await propiedadesService.actualizar(id, payload);
        propiedadId = id;
      } else {
        const { propiedad } = await propiedadesService.crear(payload);
        propiedadId = propiedad.id;
      }

      if (archivos.length > 0) {
        await propiedadesService.subirImagenes(
          propiedadId,
          archivos.map((a) => a.file),
          archivos.map((a) => a.etiqueta || null),
        );
      }
      navigate(`/propiedades/${propiedadId}`);
    } catch (err) {
      const msg = err?.response?.data?.error || 'Ocurrió un error al publicar la propiedad.';
      setErrores({ general: msg });
    } finally {
      setPublicando(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-grow w-full">
        {/* Spinner edición */}
        {cargandoProp && (
          <div className="flex-grow flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Page Header */}
        {!cargandoProp && <div className="w-full border-b border-outline-variant bg-white">
          <div className="max-w-container mx-auto px-4 md:px-10 py-10 md:py-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <h1 className="font-headline text-headline-xl md:text-[48px] text-on-surface mb-2 leading-tight">
                {esEdicion ? 'Editar propiedad' : 'Nueva propiedad'}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant">Completa la información de tu inmueble</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <button
                type="button"
                onClick={() => navigate('/propiedades')}
                className="px-6 py-3 rounded-lg font-body font-semibold text-label-md text-primary border-2 border-primary bg-transparent hover:bg-surface-container transition-colors text-center"
              >
                Cancelar
              </button>
              <button
                form="form-propiedad"
                type="submit"
                disabled={publicando}
                className="px-6 py-3 rounded-lg font-body font-semibold text-label-md text-white bg-primary border-2 border-primary hover:bg-primary-container transition-colors text-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {publicando ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {esEdicion ? 'Guardando...' : 'Publicando...'}
                  </span>
                ) : esEdicion ? 'Guardar cambios' : 'Publicar propiedad'}
              </button>
            </div>
          </div>
        </div>}

        {/* Error general */}
        {errores.general && (
          <div className="max-w-container mx-auto px-4 md:px-10 mt-6">
            <div className="bg-error/10 border border-error/30 text-error rounded-lg px-4 py-3 font-body text-body-md">
              {errores.general}
            </div>
          </div>
        )}

        {/* Formulario */}
        <form
          id="form-propiedad"
          onSubmit={publicar}
          className="max-w-container mx-auto px-4 md:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* ── Columna izquierda ── */}
          <div className="lg:col-span-7 flex flex-col gap-6">

            {/* Información básica */}
            <section className="bg-white p-6 md:p-8 rounded-xl border border-outline-variant shadow-card">
              <h2 className="font-headline text-headline-md text-on-surface border-b border-outline-variant pb-4 mb-6">
                Información básica
              </h2>
              <div className="flex flex-col gap-6">

                <div className={campo}>
                  <label className={label} htmlFor="titulo">Título de la propiedad</label>
                  <input
                    id="titulo"
                    type="text"
                    value={form.titulo}
                    onChange={(e) => set('titulo', e.target.value)}
                    placeholder="Ej. Casa moderna en Valle de Bravo"
                    className={`${inputBase} ${errores.titulo ? 'border-error' : ''}`}
                  />
                  {errores.titulo && <p className="text-error font-body text-[12px]">{errores.titulo}</p>}
                </div>

                <div className={campo}>
                  <label className={label} htmlFor="descripcion">Descripción</label>
                  <textarea
                    id="descripcion"
                    value={form.descripcion}
                    onChange={(e) => set('descripcion', e.target.value)}
                    placeholder="Describe las características principales, el entorno y los detalles únicos..."
                    rows={5}
                    className={`${inputBase} resize-y`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className={campo}>
                    <label className={label} htmlFor="tipo">Tipo de inmueble</label>
                    <select
                      id="tipo"
                      value={form.tipo}
                      onChange={(e) => set('tipo', e.target.value)}
                      className={`${inputBase} appearance-none ${errores.tipo ? 'border-error' : ''}`}
                    >
                      <option value="">Selecciona tipo</option>
                      {TIPOS.map((t) => (
                        <option key={t} value={t}>{TIPO_LABEL[t]}</option>
                      ))}
                    </select>
                    {errores.tipo && <p className="text-error font-body text-[12px]">{errores.tipo}</p>}
                  </div>
                  <div className={campo}>
                    <label className={label} htmlFor="operacion">Operación</label>
                    <select
                      id="operacion"
                      value={form.operacion}
                      onChange={(e) => set('operacion', e.target.value)}
                      className={`${inputBase} appearance-none ${errores.operacion ? 'border-error' : ''}`}
                    >
                      <option value="">Venta o Renta</option>
                      <option value="venta">Venta</option>
                      <option value="renta">Renta</option>
                    </select>
                    {errores.operacion && <p className="text-error font-body text-[12px]">{errores.operacion}</p>}
                  </div>
                </div>

                {esEdicion && (
                  <div className={campo}>
                    <label className={label} htmlFor="estado">Estado de la propiedad</label>
                    <select
                      id="estado"
                      value={form.estado}
                      onChange={(e) => set('estado', e.target.value)}
                      className={`${inputBase} appearance-none`}
                    >
                      <option value="disponible">Disponible</option>
                      <option value="en_proceso">En proceso</option>
                      <option value="reservada">Reservada</option>
                      <option value="vendida">Vendida</option>
                    </select>
                  </div>
                )}

                <div className={campo}>
                  <label className={label} htmlFor="precio">Precio (MXN)</label>
                  <div className={`flex items-center border rounded-lg bg-white px-4 ${errores.precio ? 'border-error' : 'border-outline-variant'} focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all`}>
                    <span className="font-body text-body-md text-on-surface-variant mr-2">$</span>
                    <input
                      id="precio"
                      type="number"
                      min="0"
                      step="1000"
                      value={form.precio}
                      onChange={(e) => set('precio', e.target.value)}
                      placeholder="0"
                      className="w-full py-3 bg-transparent border-none focus:ring-0 font-body text-body-md text-on-surface placeholder:text-outline outline-none"
                    />
                  </div>
                  {errores.precio && <p className="text-error font-body text-[12px]">{errores.precio}</p>}
                </div>
              </div>
            </section>

            {/* Ubicación */}
            <section className="bg-white p-6 md:p-8 rounded-xl border border-outline-variant shadow-card">
              <h2 className="font-headline text-headline-md text-on-surface border-b border-outline-variant pb-4 mb-6">
                Ubicación
              </h2>
              <div className="flex flex-col gap-6">
                <div className={campo}>
                  <label className={label} htmlFor="direccion">Dirección completa</label>
                  <input
                    id="direccion"
                    type="text"
                    value={form.direccion}
                    onChange={(e) => set('direccion', e.target.value)}
                    placeholder="Calle y número"
                    className={inputBase}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className={campo}>
                    <label className={label} htmlFor="colonia">Colonia</label>
                    <input
                      id="colonia"
                      type="text"
                      value={form.colonia}
                      onChange={(e) => set('colonia', e.target.value)}
                      placeholder="Ej. Polanco"
                      className={inputBase}
                    />
                  </div>
                  <div className={campo}>
                    <label className={label} htmlFor="ciudad">Ciudad / Municipio</label>
                    <input
                      id="ciudad"
                      type="text"
                      value={form.ciudad}
                      onChange={(e) => set('ciudad', e.target.value)}
                      placeholder="Ej. Ciudad de México"
                      className={`${inputBase} ${errores.ciudad ? 'border-error' : ''}`}
                    />
                    {errores.ciudad && <p className="text-error font-body text-[12px]">{errores.ciudad}</p>}
                  </div>
                </div>

                {/* Coordenadas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className={campo}>
                    <label className={label} htmlFor="latitud">Latitud</label>
                    <input
                      id="latitud"
                      type="number"
                      step="any"
                      value={form.latitud}
                      onChange={(e) => set('latitud', e.target.value)}
                      placeholder="Ej. 17.0700"
                      className={inputBase}
                    />
                  </div>
                  <div className={campo}>
                    <label className={label} htmlFor="longitud">Longitud</label>
                    <input
                      id="longitud"
                      type="number"
                      step="any"
                      value={form.longitud}
                      onChange={(e) => set('longitud', e.target.value)}
                      placeholder="Ej. -96.7215"
                      className={inputBase}
                    />
                  </div>
                </div>
                <p className="font-body text-[11px] text-on-surface-variant -mt-2">
                  Usa <a href="https://www.google.com/maps" target="_blank" rel="noreferrer" className="text-primary underline">Google Maps</a> → clic derecho sobre el punto → copia las coordenadas.
                </p>
              </div>
            </section>

            {/* Características */}
            <section className="bg-white p-6 md:p-8 rounded-xl border border-outline-variant shadow-card">
              <h2 className="font-headline text-headline-md text-on-surface border-b border-outline-variant pb-4 mb-6">
                Características
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[
                  { id: 'metros_cuadrados', label: 'm² Totales',       placeholder: '0' },
                  { id: 'recamaras',        label: 'Recámaras',        placeholder: '0' },
                  { id: 'banos',            label: 'Baños',            placeholder: '0' },
                  { id: 'estacionamientos', label: 'Estacionamientos', placeholder: '0' },
                ].map(({ id: fId, label: fLabel, placeholder }) => (
                  <div key={fId} className={campo}>
                    <label className={label} htmlFor={fId}>{fLabel}</label>
                    <input
                      id={fId}
                      type="number"
                      min="0"
                      step={fId === 'banos' ? '0.5' : '1'}
                      value={form[fId]}
                      onChange={(e) => set(fId, e.target.value)}
                      placeholder={placeholder}
                      className={inputBase}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ── Columna derecha ── */}
          <div className="lg:col-span-5">
            <section className="bg-white p-6 md:p-8 rounded-xl border border-outline-variant shadow-card sticky top-28">
              <div className="flex justify-between items-center border-b border-outline-variant pb-4 mb-6">
                <h2 className="font-headline text-headline-md text-on-surface">Fotografías de la propiedad</h2>
                <span className="font-body text-[12px] font-semibold bg-surface-container text-primary px-3 py-1 rounded-full">
                  {archivos.length} / 10
                </span>
              </div>

              {/* Imágenes actuales en modo edición */}
              {esEdicion && imagenesExistentes.length > 0 && (
                <div className="mb-4">
                  <p className="font-body text-[11px] font-semibold text-on-surface-variant uppercase tracking-widest mb-2">Fotos actuales</p>
                  <div className="grid grid-cols-3 gap-3">
                    {imagenesExistentes.map((img) => (
                      <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border border-outline-variant group">
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                        {img.etiqueta && (
                          <span className="absolute bottom-0 inset-x-0 bg-primary/70 text-white text-[10px] font-semibold text-center py-0.5">
                            {img.etiqueta}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => eliminarImagenExistente(img.id)}
                          className="absolute top-2 right-2 bg-white/80 hover:bg-error hover:text-white text-on-surface w-6 h-6 flex items-center justify-center rounded-full z-10 opacity-0 group-hover:opacity-100 transition-all shadow text-[14px] font-bold"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <p className="font-body text-[11px] text-on-surface-variant mt-2">Las nuevas fotos que subas se agregarán a las existentes.</p>
                </div>
              )}

              {/* Zona de arrastre */}
              <div
                onDrop={onDrop}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer mb-6 transition-colors ${
                  dragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-outline-variant hover:border-primary bg-surface'
                }`}
              >
                <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <p className="font-body font-semibold text-label-md text-primary mb-1">Arrastra tus fotos aquí</p>
                <p className="font-body text-[12px] text-on-surface-variant">o haz clic para seleccionar · JPG, PNG · Máximo 10 fotos</p>
                {archivos.length === 0 && (
                  <p className="font-body text-[12px] text-on-surface-variant mt-4 italic bg-surface-dim px-3 py-1 rounded">
                    La primera foto será la imagen principal
                  </p>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  className="hidden"
                  onChange={(e) => agregarArchivos(e.target.files)}
                />
              </div>

              {/* Grid de previews */}
              {archivos.length > 0 && (
                <>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {archivos.map((a, i) => (
                      <div key={i} className="flex flex-col gap-1">
                        <div className="relative aspect-square rounded-lg overflow-hidden border border-outline-variant group">
                          <img src={a.preview} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                          <div className={`absolute top-2 left-2 font-body text-[10px] font-semibold w-5 h-5 flex items-center justify-center rounded-full shadow z-10 ${i === 0 ? 'bg-primary text-white' : 'bg-white text-on-surface'}`}>
                            {i + 1}
                          </div>
                          <button
                            type="button"
                            onClick={() => eliminarArchivo(i)}
                            className="absolute top-2 right-2 bg-white/80 hover:bg-error hover:text-white text-on-surface w-6 h-6 flex items-center justify-center rounded-full z-10 opacity-0 group-hover:opacity-100 transition-all shadow text-[14px] font-bold"
                          >
                            ✕
                          </button>
                        </div>
                        <select
                          value={a.etiqueta}
                          onChange={(e) => setEtiqueta(i, e.target.value)}
                          className="w-full text-[11px] border border-outline-variant rounded-md px-2 py-1 bg-white text-on-surface outline-none focus:border-primary"
                        >
                          <option value="">Sin etiqueta</option>
                          <option value="portada">Portada</option>
                          <option value="sala">Sala</option>
                          <option value="cocina">Cocina</option>
                          <option value="recamara">Recámara</option>
                          <option value="bano">Baño</option>
                          <option value="jardin">Jardín</option>
                          <option value="exterior">Exterior</option>
                          <option value="otro">Otro</option>
                        </select>
                      </div>
                    ))}
                  </div>
                  <p className="font-body text-[12px] text-on-surface-variant text-center">
                    La primera foto será la imagen principal de la propiedad
                  </p>
                </>
              )}
            </section>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
};

export default NuevaPropiedadPage;
