import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoEstateElite from '../ui/LogoEstateElite';
import { mensajesService } from '../../services/mensajesService';
import imgUrl from '../../utils/imgUrl';

const Navbar = () => {
  const { autenticado, usuario, esAdmin, esAgente, logout } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menuRef = useRef(null);
  const [noLeidos, setNoLeidos] = useState(0);

  useEffect(() => {
    const cerrar = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAbierto(false);
      }
    };
    document.addEventListener('mousedown', cerrar);
    return () => document.removeEventListener('mousedown', cerrar);
  }, []);

  useEffect(() => {
    if (!autenticado) { setNoLeidos(0); return; }
    const fetchNoLeidos = () => {
      mensajesService.contarNoLeidos()
        .then((d) => setNoLeidos(d.total || 0))
        .catch(() => {});
    };
    fetchNoLeidos();
    const intervalo = setInterval(fetchNoLeidos, 30000);
    return () => clearInterval(intervalo);
  }, [autenticado]);

  const handleLogout = async () => {
    setMenuAbierto(false);
    await logout();
    navigate('/login');
  };

  const linkClase = ({ isActive }) =>
    isActive
      ? 'text-primary border-b-2 border-primary pb-1 font-body font-semibold text-label-md transition-colors duration-200'
      : 'text-on-surface-variant font-body font-semibold text-label-md hover:text-primary transition-colors duration-200';

  return (
    <header className="w-full top-0 sticky shadow-sm border-b border-outline-variant bg-surface-white z-50">
      <div className="flex justify-between items-center h-20 px-4 md:px-10 max-w-container mx-auto">

        {/* Logo + nav links */}
        <div className="flex items-center gap-8">
          <Link to="/propiedades" className="text-primary hover:opacity-80 transition-opacity">
            <LogoEstateElite />
          </Link>
          <nav className="hidden md:flex gap-6 items-center">
            {/* Admin */}
            {esAdmin && (
              <>
                <NavLink to="/admin/dashboard" className={linkClase}>Mi panel</NavLink>
                <NavLink to="/admin/usuarios" className={linkClase}>Usuarios</NavLink>
                <NavLink to="/admin/propiedades" className={linkClase}>Propiedades</NavLink>
                <NavLink to="/admin/contenido" className={linkClase}>Contenido</NavLink>
                <NavLink to="/mensajes" className={({ isActive }) =>
                  `relative flex items-center gap-1.5 ${isActive
                    ? 'text-primary border-b-2 border-primary pb-1 font-body font-semibold text-label-md'
                    : 'text-on-surface-variant font-body font-semibold text-label-md hover:text-primary transition-colors duration-200'}`
                }>
                  Mensajes
                  {noLeidos > 0 && (
                    <span className="bg-teal text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center leading-none">
                      {noLeidos > 9 ? '9+' : noLeidos}
                    </span>
                  )}
                </NavLink>
              </>
            )}
            {/* Agente */}
            {!esAdmin && esAgente && (
              <>
                <NavLink to="/agente/dashboard" className={linkClase}>Mi panel</NavLink>
                <NavLink to="/agente/propiedades" className={linkClase}>Mis propiedades</NavLink>
                <NavLink to="/mensajes" className={({ isActive }) =>
                  `relative flex items-center gap-1.5 ${isActive
                    ? 'text-primary border-b-2 border-primary pb-1 font-body font-semibold text-label-md'
                    : 'text-on-surface-variant font-body font-semibold text-label-md hover:text-primary transition-colors duration-200'}`
                }>
                  Mensajes
                  {noLeidos > 0 && (
                    <span className="bg-teal text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center leading-none">
                      {noLeidos > 9 ? '9+' : noLeidos}
                    </span>
                  )}
                </NavLink>
              </>
            )}
            {/* Comprador */}
            {autenticado && !esAdmin && !esAgente && (
              <>
                <NavLink to="/dashboard" className={linkClase}>Mi panel</NavLink>
                <NavLink to="/mensajes" className={({ isActive }) =>
                  `relative flex items-center gap-1.5 ${isActive
                    ? 'text-primary border-b-2 border-primary pb-1 font-body font-semibold text-label-md'
                    : 'text-on-surface-variant font-body font-semibold text-label-md hover:text-primary transition-colors duration-200'}`
                }>
                  Mensajes
                  {noLeidos > 0 && (
                    <span className="bg-teal text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center leading-none">
                      {noLeidos > 9 ? '9+' : noLeidos}
                    </span>
                  )}
                </NavLink>
                <NavLink to="/favoritos" className={linkClase}>Mis favoritos</NavLink>
                <NavLink to="/comparar" className={linkClase}>Comparar</NavLink>
                <NavLink to="/busquedas" className={linkClase}>Búsquedas</NavLink>
              </>
            )}
          </nav>
        </div>

        {/* Acciones derechas */}
        <div className="flex items-center gap-4">
          {/* Botón publicar — solo agente / admin */}
          {autenticado && (esAdmin || esAgente) && (
            <Link
              to="/agente/propiedades/nueva"
              className="hidden md:flex items-center justify-center bg-primary text-white font-body font-semibold text-label-md px-6 py-3 rounded-lg hover:bg-primary-container transition-colors active:scale-95"
            >
              Publicar propiedad
            </Link>
          )}

          {/* Si no autenticado → botón iniciar sesión */}
          {!autenticado && (
            <Link
              to="/login"
              className="hidden md:flex items-center justify-center bg-primary text-white font-body font-semibold text-label-md px-6 py-3 rounded-lg hover:bg-primary-container transition-colors active:scale-95"
            >
              Iniciar sesión
            </Link>
          )}

          {/* Avatar con dropdown */}
          {autenticado && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuAbierto(!menuAbierto)}
                className="w-10 h-10 rounded-full border-2 border-outline-variant overflow-hidden focus:outline-none focus:ring-2 focus:ring-teal active:scale-95 transition-transform"
              >
                {usuario?.avatar ? (
                  <img src={imgUrl(usuario.avatar)} alt={usuario.nombre} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-primary-container flex items-center justify-center text-white font-headline font-bold text-sm">
                    {usuario?.nombre?.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>

              {menuAbierto && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-card-hover border border-outline-variant overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-outline-variant">
                    <p className="font-body font-semibold text-on-surface text-sm truncate">{usuario?.nombre}</p>
                    <p className="font-body text-on-surface-variant text-xs truncate">{usuario?.email}</p>
                  </div>
                  <Link
                    to={esAdmin ? '/admin/dashboard' : esAgente ? '/agente/dashboard' : '/dashboard'}
                    onClick={() => setMenuAbierto(false)}
                    className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                  >
                    {esAdmin ? 'Panel de control' : 'Mi panel'}
                  </Link>
                  <Link
                    to={esAgente ? `/agentes/${usuario?.id}` : '/perfil'}
                    onClick={() => setMenuAbierto(false)}
                    className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                  >
                    Mi perfil
                  </Link>
                  {esAdmin && (
                    <>
                      <Link
                        to="/admin/usuarios"
                        onClick={() => setMenuAbierto(false)}
                        className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                      >
                        Gestión de usuarios
                      </Link>
                      <Link
                        to="/admin/propiedades"
                        onClick={() => setMenuAbierto(false)}
                        className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                      >
                        Gestión de propiedades
                      </Link>
                      <Link
                        to="/admin/contenido"
                        onClick={() => setMenuAbierto(false)}
                        className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                      >
                        Contenido de páginas
                      </Link>
                    </>
                  )}
                  {!esAdmin && esAgente && (
                    <Link
                      to="/agente/propiedades"
                      onClick={() => setMenuAbierto(false)}
                      className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                    >
                      Mis propiedades
                    </Link>
                  )}
                  <Link
                    to="/mensajes"
                    onClick={() => setMenuAbierto(false)}
                    className="flex items-center justify-between px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                  >
                    <span>Mensajes</span>
                    {noLeidos > 0 && (
                      <span className="bg-teal text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center leading-none">
                        {noLeidos > 9 ? '9+' : noLeidos}
                      </span>
                    )}
                  </Link>
                  {!esAdmin && (
                    <Link
                      to="/favoritos"
                      onClick={() => setMenuAbierto(false)}
                      className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                    >
                      Mis favoritos
                    </Link>
                  )}
                  {!esAdmin && !esAgente && (
                    <>
                      <Link
                        to="/comparar"
                        onClick={() => setMenuAbierto(false)}
                        className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                      >
                        Comparar propiedades
                      </Link>
                      <Link
                        to="/busquedas"
                        onClick={() => setMenuAbierto(false)}
                        className="flex items-center gap-2 px-4 py-3 text-on-surface font-body text-body-md hover:bg-surface-low transition-colors"
                      >
                        Búsquedas guardadas
                      </Link>
                    </>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2 px-4 py-3 text-error font-body text-body-md hover:bg-surface-low transition-colors border-t border-outline-variant"
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
