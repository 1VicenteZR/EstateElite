import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(authService.getUsuarioLocal());
  const [cargando, setCargando] = useState(true);

  // Verificar token al montar
  useEffect(() => {
    const verificar = async () => {
      if (authService.getToken()) {
        try {
          const u = await authService.me();
          setUsuario(u);
          localStorage.setItem('usuario', JSON.stringify(u));
        } catch {
          setUsuario(null);
        }
      }
      setCargando(false);
    };
    verificar();
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    setUsuario(data.usuario);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload);
    setUsuario(data.usuario);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUsuario(null);
  }, []);

  const esAdmin   = usuario?.rol === 'admin';
  const esAgente  = usuario?.rol === 'agente';
  const esComprador = usuario?.rol === 'comprador';
  const autenticado = !!usuario;

  const actualizarUsuarioLocal = useCallback((datos) => {
    setUsuario((prev) => {
      const nuevo = { ...prev, ...datos };
      localStorage.setItem('usuario', JSON.stringify(nuevo));
      return nuevo;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, autenticado, esAdmin, esAgente, esComprador, login, register, logout, actualizarUsuarioLocal }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};
