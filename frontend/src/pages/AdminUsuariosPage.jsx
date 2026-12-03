import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const SHADOW = { boxShadow: '0 2px 4px rgba(19,27,46,0.08), 0 12px 24px rgba(19,27,46,0.04)' };

const ROL_COLOR = { admin: 'bg-error/10 text-error', agente: 'bg-teal/10 text-teal', comprador: 'bg-primary/10 text-primary' };
const ROL_LABEL = { admin: 'Admin', agente: 'Agente', comprador: 'Comprador' };

const FORM_VACIO = { nombre: '', email: '', password: '', rol: 'comprador', telefono: '' };

// ─── MODAL ────────────────────────────────────────────────────────────────────
const ModalUsuario = ({ usuarioEditar, onGuardar, onCerrar, cargando }) => {
  const esNuevo = !usuarioEditar;
  const [form, setForm] = useState(esNuevo ? FORM_VACIO : {
    nombre: usuarioEditar.nombre,
    email: usuarioEditar.email,
    password: '',
    rol: usuarioEditar.rol,
    telefono: usuarioEditar.telefono || '',
  });
  const [error, setError] = useState('');

  const cambiar = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.nombre.trim() || !form.email.trim()) { setError('Nombre y correo son obligatorios'); return; }
    if (esNuevo && !form.password.trim()) { setError('La contraseña es obligatoria para usuarios nuevos'); return; }
    await onGuardar(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden" style={SHADOW}>
        <div className="px-6 py-5 border-b border-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-[18px] font-bold text-on-surface">
            {esNuevo ? 'Crear usuario' : 'Editar usuario'}
          </h2>
          <button onClick={onCerrar} className="p-2 hover:bg-surface-container rounded-lg text-on-surface-variant">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={enviar} className="px-6 py-5 space-y-4">
          {error && <p className="text-error text-[13px] bg-error/10 px-3 py-2 rounded-lg">{error}</p>}

          <div>
            <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Nombre completo</label>
            <input name="nombre" value={form.nombre} onChange={cambiar} placeholder="Ej. Ana García" className="w-full px-4 py-3 border border-outline-variant rounded-lg text-[14px] focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Correo electrónico</label>
            <input name="email" type="email" value={form.email} onChange={cambiar} placeholder="correo@ejemplo.com" className="w-full px-4 py-3 border border-outline-variant rounded-lg text-[14px] focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Contraseña {!esNuevo && <span className="text-on-surface-variant font-normal normal-case">(vacío = no cambiar)</span>}
            </label>
            <input name="password" type="password" value={form.password} onChange={cambiar} placeholder={esNuevo ? 'Mínimo 8 caracteres' : '••••••••'} className="w-full px-4 py-3 border border-outline-variant rounded-lg text-[14px] focus:outline-none focus:border-primary" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Rol</label>
              <select name="rol" value={form.rol} onChange={cambiar} className="w-full px-4 py-3 border border-outline-variant rounded-lg text-[14px] focus:outline-none focus:border-primary bg-white">
                <option value="comprador">Comprador</option>
                <option value="agente">Agente</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Teléfono</label>
              <input name="telefono" value={form.telefono} onChange={cambiar} placeholder="+52 951..." className="w-full px-4 py-3 border border-outline-variant rounded-lg text-[14px] focus:outline-none focus:border-primary" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onCerrar} className="flex-1 py-3 border border-outline-variant rounded-lg text-[14px] font-semibold text-on-surface hover:bg-surface transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={cargando} className="flex-1 py-3 bg-primary text-white rounded-lg text-[14px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-60">
              {cargando ? 'Guardando...' : esNuevo ? 'Crear usuario' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── PÁGINA ───────────────────────────────────────────────────────────────────
const AdminUsuariosPage = () => {
  const { usuario: yo } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [total, setTotal]       = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [pagina, setPagina]     = useState(1);
  const [search, setSearch]     = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('');
  const [cargando, setCargando] = useState(true);
  const [modal, setModal]       = useState(null); // null | 'nuevo' | usuario
  const [guardando, setGuardando] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(null);
  const [toast, setToast]       = useState('');

  const mostrarToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const params = { page: pagina, limit: 12, search, rol: filtroRol, activo: filtroActivo };
      const data = await adminService.listarUsuarios(params);
      setUsuarios(data.usuarios);
      setTotal(data.total);
      setTotalPaginas(data.totalPaginas);
    } catch { setUsuarios([]); }
    finally { setCargando(false); }
  }, [pagina, search, filtroRol, filtroActivo]);

  useEffect(() => { cargar(); }, [cargar]);

  const handleGuardar = async (form) => {
    setGuardando(true);
    try {
      if (modal === 'nuevo') {
        await adminService.crearUsuario(form);
        mostrarToast('Usuario creado correctamente');
      } else {
        await adminService.actualizarUsuario(modal.id, form);
        mostrarToast('Usuario actualizado');
      }
      setModal(null);
      cargar();
    } catch (err) {
      mostrarToast(err.response?.data?.mensaje || 'Error al guardar');
    } finally { setGuardando(false); }
  };

  const toggleActivo = async (u) => {
    try {
      await adminService.actualizarUsuario(u.id, { activo: !u.activo });
      mostrarToast(u.activo ? 'Usuario desactivado' : 'Usuario activado');
      cargar();
    } catch { mostrarToast('Error al cambiar estado'); }
  };

  const toggleVerificado = async (u) => {
    try {
      await adminService.actualizarUsuario(u.id, { verificado: !u.verificado });
      mostrarToast(u.verificado ? 'Verificación removida' : 'Agente verificado');
      cargar();
    } catch { mostrarToast('Error al cambiar verificación'); }
  };

  const confirmarEliminacion = async () => {
    try {
      await adminService.eliminarUsuario(confirmarEliminar.id);
      mostrarToast('Usuario desactivado');
      setConfirmarEliminar(null);
      cargar();
    } catch (err) { mostrarToast(err.response?.data?.mensaje || 'Error'); setConfirmarEliminar(null); }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-on-surface text-white px-5 py-3 rounded-xl text-[14px] font-semibold shadow-lg animate-pulse">
          {toast}
        </div>
      )}

      {/* Modales */}
      {modal && (
        <ModalUsuario usuarioEditar={modal === 'nuevo' ? null : modal} onGuardar={handleGuardar} onCerrar={() => setModal(null)} cargando={guardando} />
      )}
      {confirmarEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-2xl p-6" style={SHADOW}>
            <h3 className="font-headline text-[18px] font-bold text-on-surface mb-2">¿Desactivar usuario?</h3>
            <p className="text-on-surface-variant text-[14px] mb-6">
              <strong>{confirmarEliminar.nombre}</strong> no podrá iniciar sesión. Sus datos se conservan.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmarEliminar(null)} className="flex-1 py-3 border border-outline-variant rounded-lg text-[14px] font-semibold">Cancelar</button>
              <button onClick={confirmarEliminacion} className="flex-1 py-3 bg-error text-white rounded-lg text-[14px] font-semibold">Desactivar</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-grow max-w-container mx-auto w-full px-4 md:px-10 py-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-headline text-[28px] font-bold text-on-surface">Gestión de usuarios</h1>
            <p className="text-on-surface-variant text-[14px] mt-1">{total} usuario{total !== 1 ? 's' : ''} en la plataforma</p>
          </div>
          <button onClick={() => setModal('nuevo')} className="flex items-center gap-2 bg-primary text-white font-semibold text-[14px] px-5 py-3 rounded-lg hover:opacity-90 transition-opacity self-start md:self-auto">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Nuevo usuario
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-xl border border-outline-variant p-4 mb-6 flex flex-wrap gap-3" style={SHADOW}>
          <div className="flex-1 min-w-[200px] relative">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPagina(1); }} placeholder="Buscar por nombre o correo..." className="w-full pl-9 pr-4 py-2.5 border border-outline-variant rounded-lg text-[13px] focus:outline-none focus:border-primary" />
          </div>
          <select value={filtroRol} onChange={(e) => { setFiltroRol(e.target.value); setPagina(1); }} className="px-4 py-2.5 border border-outline-variant rounded-lg text-[13px] bg-white focus:outline-none focus:border-primary">
            <option value="">Todos los roles</option>
            <option value="admin">Admin</option>
            <option value="agente">Agente</option>
            <option value="comprador">Comprador</option>
          </select>
          <select value={filtroActivo} onChange={(e) => { setFiltroActivo(e.target.value); setPagina(1); }} className="px-4 py-2.5 border border-outline-variant rounded-lg text-[13px] bg-white focus:outline-none focus:border-primary">
            <option value="">Todos los estados</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-xl border border-outline-variant overflow-hidden" style={SHADOW}>
          {cargando ? (
            <div className="p-12 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
            </div>
          ) : usuarios.length === 0 ? (
            <div className="py-16 text-center text-on-surface-variant text-[14px]">No se encontraron usuarios.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface text-on-surface-variant text-[11px] font-bold uppercase tracking-wider">
                    <th className="px-6 py-3">Usuario</th>
                    <th className="px-4 py-3">Correo</th>
                    <th className="px-4 py-3">Teléfono</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3">Registro</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {usuarios.map((u) => (
                    <tr key={u.id} className={`hover:bg-surface transition-colors ${!u.activo ? 'opacity-60' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {u.nombre?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-[13px] text-on-surface">{u.nombre}</p>
                            {u.id === yo?.id && <span className="text-[10px] text-teal font-bold">Tú</span>}
                            {u.rol === 'agente' && u.verificado && (
                              <span className="flex items-center gap-0.5 text-[10px] text-teal-700 font-semibold">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Verificado
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-on-surface-variant text-[13px]">{u.email}</td>
                      <td className="px-4 py-4 text-on-surface-variant text-[13px]">{u.telefono || '—'}</td>
                      <td className="px-4 py-4">
                        <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${ROL_COLOR[u.rol]}`}>{ROL_LABEL[u.rol]}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`flex items-center gap-1.5 text-[12px] font-semibold ${u.activo ? 'text-teal' : 'text-on-surface-variant'}`}>
                          <span className={`w-2 h-2 rounded-full ${u.activo ? 'bg-teal' : 'bg-outline'}`} />
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-on-surface-variant text-[12px]">
                        {new Date(u.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {/* Toggle verificado (solo agentes) */}
                          {u.rol === 'agente' && (
                            <button
                              onClick={() => toggleVerificado(u)}
                              title={u.verificado ? 'Quitar verificación' : 'Verificar agente'}
                              className={`p-2 rounded-lg transition-colors ${u.verificado ? 'text-teal hover:bg-teal/10' : 'text-on-surface-variant hover:bg-surface-container'}`}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </button>
                          )}
                          {/* Toggle activo */}
                          {u.id !== yo?.id && (
                            <button onClick={() => toggleActivo(u)} title={u.activo ? 'Desactivar' : 'Activar'}
                              className={`p-2 rounded-lg transition-colors ${u.activo ? 'hover:bg-error/10 text-on-surface-variant hover:text-error' : 'hover:bg-teal/10 text-on-surface-variant hover:text-teal'}`}>
                              {u.activo
                                ? <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                                : <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                            </button>
                          )}
                          {/* Editar */}
                          <button onClick={() => setModal(u)} title="Editar" className="p-2 hover:bg-surface-container rounded-lg transition-colors text-on-surface-variant">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          {/* Eliminar */}
                          {u.id !== yo?.id && u.activo && (
                            <button onClick={() => setConfirmarEliminar(u)} title="Desactivar cuenta" className="p-2 hover:bg-error/10 rounded-lg transition-colors text-on-surface-variant hover:text-error">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          )}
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
                <button onClick={() => setPagina((p) => p - 1)} disabled={pagina <= 1} className="px-4 py-2 border border-outline-variant rounded-lg text-[13px] font-semibold disabled:opacity-40 hover:bg-surface transition-colors">
                  Anterior
                </button>
                <button onClick={() => setPagina((p) => p + 1)} disabled={pagina >= totalPaginas} className="px-4 py-2 border border-outline-variant rounded-lg text-[13px] font-semibold disabled:opacity-40 hover:bg-surface transition-colors">
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminUsuariosPage;
