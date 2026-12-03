import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Cropper from 'react-easy-crop';
import { useAuth } from '../context/AuthContext';
import { perfilService } from '../services/perfilService';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import imgUrl from '../utils/imgUrl';

const SHADOW = { boxShadow: '0 2px 4px rgba(15,23,42,0.04), 0 12px 24px rgba(15,23,42,0.04)' };
const MESH   = {
  backgroundColor: '#f8f9ff',
  backgroundImage: 'radial-gradient(at 0% 0%, rgba(211,228,254,0.5) 0, transparent 50%), radial-gradient(at 100% 100%, rgba(239,244,255,0.5) 0, transparent 50%)',
};

const ROL_LABEL = { admin: 'Administrador', agente: 'Agente Inmobiliario', comprador: 'Comprador' };
const INPUT = 'w-full px-4 py-3 border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all';
const INPUT_DISABLED = 'w-full px-4 py-3 border border-outline-variant rounded-lg text-[15px] text-on-surface-variant bg-surface-low cursor-not-allowed';

/* ── Utilidad canvas para recortar ── */
const crearImagen = (url) => new Promise((res, rej) => {
  const img = new Image();
  img.addEventListener('load', () => res(img));
  img.addEventListener('error', rej);
  img.setAttribute('crossOrigin', 'anonymous');
  img.src = url;
});

const recortarImagen = async (src, pixelCrop) => {
  const imagen = await crearImagen(src);
  const canvas = document.createElement('canvas');
  const SIZE = 400;
  canvas.width = SIZE;
  canvas.height = SIZE;
  canvas.getContext('2d').drawImage(
    imagen,
    pixelCrop.x, pixelCrop.y,
    pixelCrop.width, pixelCrop.height,
    0, 0, SIZE, SIZE,
  );
  return new Promise((res) => canvas.toBlob((b) => res(b), 'image/jpeg', 0.92));
};

/* ── Modal recortador ── */
const CropModal = ({ imageSrc, onConfirm, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedPixels, setCroppedPixels] = useState(null);
  const [confirmando, setConfirmando] = useState(false);

  const onCropComplete = useCallback((_, px) => setCroppedPixels(px), []);

  const handleConfirm = async () => {
    if (!croppedPixels) return;
    setConfirmando(true);
    const blob = await recortarImagen(imageSrc, croppedPixels);
    const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
    await onConfirm(file);
    setConfirmando(false);
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col" style={{ background: 'rgba(30,30,30,0.97)' }}>

      {/* Barra superior */}
      <div className="flex justify-between items-center px-4 py-3 flex-shrink-0">
        <button
          onClick={onCancel}
          className="text-white/80 hover:text-white transition-colors p-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <span className="text-white/70 text-sm font-medium">Arrastra la imagen para ajustarla</span>
        <div className="w-6" />
      </div>

      {/* Área del crop */}
      <div className="flex-grow relative">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
          minZoom={1}
          maxZoom={3}
          style={{
            containerStyle: { background: 'transparent' },
            cropAreaStyle: { border: '2px solid rgba(255,255,255,0.8)' },
          }}
        />

        {/* Botones zoom — costado derecho */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-1 z-10">
          <button
            onClick={() => setZoom((z) => Math.min(z + 0.15, 3))}
            className="w-9 h-9 bg-white/90 hover:bg-white text-on-surface rounded-t-lg flex items-center justify-center font-bold text-lg transition-colors shadow"
          >
            +
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(z - 0.15, 1))}
            className="w-9 h-9 bg-white/90 hover:bg-white text-on-surface rounded-b-lg flex items-center justify-center font-bold text-lg transition-colors shadow"
          >
            −
          </button>
        </div>
      </div>

      {/* Barra inferior — slider de zoom */}
      <div className="flex-shrink-0 px-8 py-3">
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full accent-white"
          style={{ accentColor: '#fff' }}
        />
      </div>

      {/* Botón confirmar — esquina inferior derecha */}
      <div className="flex-shrink-0 flex justify-end px-6 pb-8 pt-2">
        <button
          onClick={handleConfirm}
          disabled={confirmando}
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-95 disabled:opacity-60"
          style={{ background: '#22c55e' }}
        >
          {confirmando
            ? <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            )}
        </button>
      </div>
    </div>
  );
};

/* ── Página principal ── */
const PerfilPage = () => {
  const { usuario: usuarioCtx, actualizarUsuarioLocal } = useAuth();

  const [perfil,         setPerfil]         = useState(null);
  const [cargando,       setCargando]       = useState(true);
  const [guardando,      setGuardando]      = useState(false);
  const [cambiandoPwd,   setCambiandoPwd]   = useState(false);
  const [subiendoAvatar, setSubiendoAvatar] = useState(false);
  const [avatarPreview,  setAvatarPreview]  = useState(null);
  const [toast,          setToast]          = useState({ msg: '', tipo: 'ok' });
  const [pwdError,       setPwdError]       = useState('');
  const [guardadoOk,     setGuardadoOk]     = useState(false);

  /* crop modal */
  const [cropSrc,    setCropSrc]    = useState(null);
  const [cropAbierto, setCropAbierto] = useState(false);

  const [form,    setForm]    = useState({ nombre: '', telefono: '', bio: '', ubicacion: '' });
  const [pwdForm, setPwdForm] = useState({ passwordActual: '', passwordNuevo: '', confirmar: '' });

  const fileRef  = useRef(null);
  const fileRef2 = useRef(null);

  const mostrarToast = (msg, tipo = 'ok') => {
    setToast({ msg, tipo });
    setTimeout(() => setToast({ msg: '', tipo: 'ok' }), 3500);
  };

  useEffect(() => {
    perfilService.obtener()
      .then((d) => {
        setPerfil(d.usuario);
        setForm({
          nombre:    d.usuario.nombre    || '',
          telefono:  d.usuario.telefono  || '',
          bio:       d.usuario.bio       || '',
          ubicacion: d.usuario.ubicacion || '',
        });
      })
      .catch(() => mostrarToast('Error al cargar perfil', 'error'))
      .finally(() => setCargando(false));
  }, []);

  /* Cuando se selecciona un archivo → abrir recortador */
  const handleArchivoSeleccionado = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const url = URL.createObjectURL(file);
    setCropSrc(url);
    setCropAbierto(true);
  };

  /* Cuando el usuario confirma el crop */
  const handleCropConfirm = async (file) => {
    setCropAbierto(false);
    if (cropSrc) { URL.revokeObjectURL(cropSrc); setCropSrc(null); }
    const preview = URL.createObjectURL(file);
    setAvatarPreview(preview);
    setSubiendoAvatar(true);
    try {
      const { avatar } = await perfilService.subirAvatar(file);
      setPerfil((p) => ({ ...p, avatar }));
      actualizarUsuarioLocal({ avatar });
      mostrarToast('Foto actualizada correctamente');
    } catch {
      mostrarToast('Error al subir imagen', 'error');
      setAvatarPreview(null);
    } finally { setSubiendoAvatar(false); }
  };

  const handleCropCancel = () => {
    setCropAbierto(false);
    if (cropSrc) { URL.revokeObjectURL(cropSrc); setCropSrc(null); }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return mostrarToast('El nombre no puede estar vacío', 'error');
    setGuardando(true);
    setGuardadoOk(false);
    try {
      const { usuario } = await perfilService.actualizar(form);
      setPerfil(usuario);
      setForm({ nombre: usuario.nombre || '', telefono: usuario.telefono || '', bio: usuario.bio || '', ubicacion: usuario.ubicacion || '' });
      actualizarUsuarioLocal({ nombre: usuario.nombre });
      setGuardadoOk(true);
      setTimeout(() => setGuardadoOk(false), 2500);
    } catch { mostrarToast('Error al guardar cambios', 'error'); }
    finally { setGuardando(false); }
  };

  const handleCancelar = () => {
    if (!perfil) return;
    setForm({ nombre: perfil.nombre || '', telefono: perfil.telefono || '', bio: perfil.bio || '', ubicacion: perfil.ubicacion || '' });
    setPwdError('');
  };

  const handleCambiarPwd = async (e) => {
    e.preventDefault();
    setPwdError('');
    if (pwdForm.passwordNuevo !== pwdForm.confirmar) return setPwdError('Las contraseñas nuevas no coinciden');
    if (pwdForm.passwordNuevo.length < 6) return setPwdError('La nueva contraseña debe tener al menos 6 caracteres');
    setCambiandoPwd(true);
    try {
      await perfilService.cambiarPassword({ passwordActual: pwdForm.passwordActual, passwordNuevo: pwdForm.passwordNuevo });
      setPwdForm({ passwordActual: '', passwordNuevo: '', confirmar: '' });
      mostrarToast('Contraseña actualizada correctamente');
    } catch (err) {
      setPwdError(err?.response?.data?.mensaje || 'Error al cambiar contraseña');
    } finally { setCambiandoPwd(false); }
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

  const avatarSrc = avatarPreview || imgUrl(perfil?.avatar);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Modal recortador */}
      {cropAbierto && cropSrc && (
        <CropModal
          imageSrc={cropSrc}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}

      {/* Toast */}
      {toast.msg && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl text-[14px] font-semibold shadow-lg ${toast.tipo === 'error' ? 'bg-error text-white' : 'bg-on-surface text-white'}`}>
          {toast.msg}
        </div>
      )}

      <main className="flex-grow py-12 px-4 md:px-10" style={MESH}>
        <div className="max-w-4xl mx-auto">

          <div className="mb-10">
            <h1 className="font-headline text-[48px] font-bold text-primary leading-tight">Mi Perfil</h1>
            <p className="text-on-surface-variant mt-2 text-[16px]">
              Administra tu información pública y detalles de contacto profesional.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Columna izquierda — foto */}
            <div className="lg:col-span-4">
              <div className="bg-white p-8 rounded-xl flex flex-col items-center text-center" style={SHADOW}>

                <div className="relative group mb-4">
                  <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-white bg-surface-container" style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.12)' }}>
                    {avatarSrc
                      ? <img src={avatarSrc} alt="Foto de perfil" className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-primary-container flex items-center justify-center text-white font-headline font-bold" style={{ fontSize: '3.5rem' }}>
                          {perfil?.nombre?.charAt(0).toUpperCase()}
                        </div>}
                    {subiendoAvatar && (
                      <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                        <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full" />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="absolute bottom-2 right-2 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center border-2 border-white shadow-lg hover:bg-primary-container transition-colors active:scale-90"
                    title="Cambiar foto"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                  {/* inputs ocultos — un solo onChange apunta al mismo handler */}
                  <input ref={fileRef}  type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleArchivoSeleccionado} />
                  <input ref={fileRef2} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleArchivoSeleccionado} />
                </div>

                <h3 className="font-headline text-[22px] font-bold text-on-surface">{perfil?.nombre}</h3>
                <p className="text-on-surface-variant text-[14px] font-semibold mb-6">{ROL_LABEL[perfil?.rol] || perfil?.rol}</p>

                <div className="w-full pt-6 border-t border-outline-variant">
                  <button
                    onClick={() => fileRef2.current?.click()}
                    className="w-full py-2.5 text-primary text-[14px] font-semibold border border-primary rounded-lg hover:bg-surface-low transition-colors active:scale-95"
                  >
                    Subir nueva imagen
                  </button>
                  <p className="text-[11px] text-on-surface-variant mt-3 px-2">JPG, PNG o WebP. Máximo 3 MB. Puedes ajustar y recortar antes de subir.</p>
                </div>

                {perfil?.rol === 'agente' && (
                  <Link
                    to={`/agentes/${perfil.id}`}
                    className="mt-4 w-full flex items-center justify-center gap-1.5 text-on-surface-variant text-[13px] hover:text-primary transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Ver mi perfil público
                  </Link>
                )}
              </div>
            </div>

            {/* Columna derecha */}
            <div className="lg:col-span-8 flex flex-col gap-6">

              <div className="bg-white p-8 rounded-xl" style={SHADOW}>
                <form onSubmit={handleGuardar} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[14px] font-semibold text-on-surface tracking-wide">Nombre completo</label>
                      <input type="text" value={form.nombre} onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))} className={INPUT} placeholder="Tu nombre completo" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[14px] font-semibold text-on-surface tracking-wide">Correo electrónico</label>
                      <input type="email" value={perfil?.email || ''} disabled className={INPUT_DISABLED} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[14px] font-semibold text-on-surface tracking-wide">Teléfono de contacto</label>
                      <input type="tel" value={form.telefono} onChange={(e) => setForm((p) => ({ ...p, telefono: e.target.value }))} className={INPUT} placeholder="Ej. 951 123 4567" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[14px] font-semibold text-on-surface tracking-wide">Cargo / Rol</label>
                      <input type="text" value={ROL_LABEL[perfil?.rol] || perfil?.rol || ''} disabled className={INPUT_DISABLED} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[14px] font-semibold text-on-surface tracking-wide">Bio / Descripción corta</label>
                    <textarea rows={4} value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} className={`${INPUT} resize-none`} placeholder="Cuéntanos sobre tu experiencia profesional..." />
                  </div>

                  <div className="flex flex-col gap-2 md:w-1/2">
                    <label className="text-[14px] font-semibold text-on-surface tracking-wide">Ubicación / Ciudad</label>
                    <div className="relative">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <input type="text" value={form.ubicacion} onChange={(e) => setForm((p) => ({ ...p, ubicacion: e.target.value }))} className={`${INPUT} pl-10`} placeholder="Ej. Oaxaca, México" />
                    </div>
                  </div>

                  <div className="pt-8 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-end gap-4">
                    <button type="button" onClick={handleCancelar} className="w-full sm:w-auto px-8 py-3 text-on-surface text-[14px] font-semibold border border-outline rounded-lg hover:bg-surface-low transition-colors active:scale-95">
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={guardando}
                      className={`w-full sm:w-auto px-8 py-3 text-[14px] font-semibold rounded-lg shadow transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2 ${guardadoOk ? 'bg-on-tertiary-container text-white' : 'bg-primary text-white hover:opacity-90'}`}
                    >
                      {guardando
                        ? <><span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full inline-block" /> Guardando...</>
                        : guardadoOk
                        ? <><svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> ¡Guardado!</>
                        : 'Guardar cambios'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-white p-8 rounded-xl" style={SHADOW}>
                <h2 className="font-headline text-[20px] font-bold text-on-surface mb-1">Seguridad</h2>
                <p className="text-on-surface-variant text-[14px] mb-6">Actualiza tu contraseña de acceso.</p>
                <form onSubmit={handleCambiarPwd} className="space-y-5">
                  {pwdError && <p className="text-error text-[13px] font-medium">{pwdError}</p>}
                  <div className="flex flex-col gap-2 md:w-1/2">
                    <label className="text-[14px] font-semibold text-on-surface tracking-wide">Contraseña actual</label>
                    <input type="password" value={pwdForm.passwordActual} onChange={(e) => setPwdForm((p) => ({ ...p, passwordActual: e.target.value }))} className={INPUT} placeholder="Tu contraseña actual" autoComplete="current-password" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <label className="text-[14px] font-semibold text-on-surface tracking-wide">Nueva contraseña</label>
                      <input type="password" value={pwdForm.passwordNuevo} onChange={(e) => setPwdForm((p) => ({ ...p, passwordNuevo: e.target.value }))} className={INPUT} placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[14px] font-semibold text-on-surface tracking-wide">Confirmar contraseña</label>
                      <input type="password" value={pwdForm.confirmar} onChange={(e) => setPwdForm((p) => ({ ...p, confirmar: e.target.value }))} className={INPUT} placeholder="Repite la nueva contraseña" autoComplete="new-password" />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4 border-t border-outline-variant">
                    <button type="submit" disabled={cambiandoPwd} className="px-8 py-3 border border-outline text-on-surface text-[14px] font-semibold rounded-lg hover:bg-surface-low transition-colors active:scale-95 disabled:opacity-60">
                      {cambiandoPwd ? 'Cambiando...' : 'Cambiar contraseña'}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PerfilPage;
