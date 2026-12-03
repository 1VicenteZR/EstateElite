import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { favoritosService } from '../../services/favoritosService';

const BotonFavorito = ({ propiedadId, inicial = false, className = '', onToggle }) => {
  const { autenticado } = useAuth();
  const navigate = useNavigate();
  const [activo, setActivo] = useState(inicial);
  const [cargando, setCargando] = useState(false);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!autenticado) {
      navigate('/login');
      return;
    }
    if (cargando) return;
    setCargando(true);
    try {
      const data = await favoritosService.toggle(propiedadId);
      setActivo(data.favorito);
      onToggle?.(data.favorito);
    } finally {
      setCargando(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={activo ? 'Quitar de favoritos' : 'Guardar en favoritos'}
      className={`flex items-center justify-center transition-all ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className={`w-5 h-5 transition-all duration-200 ${cargando ? 'opacity-50 scale-90' : 'scale-100'} ${
          activo ? 'fill-red-500 stroke-red-500' : 'fill-none stroke-current'
        }`}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
};

export default BotonFavorito;
