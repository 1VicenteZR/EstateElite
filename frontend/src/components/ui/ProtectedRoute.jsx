import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// roles: string o array de strings. Ej: 'admin' | ['admin','agente']
const ProtectedRoute = ({ children, roles }) => {
  const { autenticado, usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!autenticado) return <Navigate to="/login" replace />;

  if (roles) {
    const rolesArray = Array.isArray(roles) ? roles : [roles];
    if (!rolesArray.includes(usuario.rol)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
