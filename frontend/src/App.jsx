import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ui/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PropiedadesPage from './pages/PropiedadesPage';
import DetallePropiedadPage from './pages/DetallePropiedadPage';
import NuevaPropiedadPage from './pages/NuevaPropiedadPage';
import MisPropiedadesPage from './pages/MisPropiedadesPage';
import MisFavoritosPage from './pages/MisFavoritosPage';
import MensajesPage from './pages/MensajesPage';
import AdminUsuariosPage from './pages/AdminUsuariosPage';
import AdminPropiedadesPage from './pages/AdminPropiedadesPage';
import AdminContenidoPage from './pages/AdminContenidoPage';
import PerfilAgentePage from './pages/PerfilAgentePage';
import PerfilPage from './pages/PerfilPage';
import LandingPage from './pages/LandingPage';
import BusquedasGuardadasPage from './pages/BusquedasGuardadasPage';
import ComparadorPage from './pages/ComparadorPage';
import PrivacidadPage from './pages/PrivacidadPage';
import TerminosPage from './pages/TerminosPage';
import CookiesPage from './pages/CookiesPage';
import NosotrosPage from './pages/NosotrosPage';
import ContactoPage from './pages/ContactoPage';

// Redirige autenticados lejos de login/register
const PublicRoute = ({ children }) => {
  const { autenticado, usuario, cargando } = useAuth();
  if (cargando) return null;
  if (autenticado) {
    if (usuario.rol === 'admin')  return <Navigate to="/admin/dashboard" replace />;
    if (usuario.rol === 'agente') return <Navigate to="/agente/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

const AppRoutes = () => (
  <Routes>
    {/* Landing */}
    <Route path="/" element={<LandingPage />} />

    {/* Públicas */}
    <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

    {/* Listado de propiedades — pública */}
    <Route path="/propiedades" element={<PropiedadesPage />} />
    <Route path="/propiedades/:id" element={<DetallePropiedadPage />} />

    {/* Perfil público de agente — accesible sin login */}
    <Route path="/agentes/:id" element={<PerfilAgentePage />} />

    {/* Mi perfil — cualquier usuario autenticado */}
    <Route path="/perfil" element={
      <ProtectedRoute roles={['comprador', 'agente', 'admin']}>
        <PerfilPage />
      </ProtectedRoute>
    } />

    {/* Agente / Admin — mis propiedades */}
    <Route path="/agente/propiedades" element={
      <ProtectedRoute roles={['agente', 'admin']}>
        <MisPropiedadesPage />
      </ProtectedRoute>
    } />

    {/* Agente / Admin — nueva propiedad */}
    <Route path="/agente/propiedades/nueva" element={
      <ProtectedRoute roles={['agente', 'admin']}>
        <NuevaPropiedadPage />
      </ProtectedRoute>
    } />

    {/* Agente / Admin — editar propiedad */}
    <Route path="/agente/propiedades/:id/editar" element={
      <ProtectedRoute roles={['agente', 'admin']}>
        <NuevaPropiedadPage />
      </ProtectedRoute>
    } />

    {/* Comprador — favoritos */}
    <Route path="/favoritos" element={
      <ProtectedRoute roles={['comprador', 'admin', 'agente']}>
        <MisFavoritosPage />
      </ProtectedRoute>
    } />

    {/* Mensajes — todos los usuarios autenticados */}
    <Route path="/mensajes" element={
      <ProtectedRoute roles={['comprador', 'agente', 'admin']}>
        <MensajesPage />
      </ProtectedRoute>
    } />

    {/* Comprador */}
    <Route path="/dashboard" element={
      <ProtectedRoute roles={['comprador', 'admin', 'agente']}>
        <DashboardPage />
      </ProtectedRoute>
    } />

    {/* Admin — dashboard */}
    <Route path="/admin/dashboard" element={
      <ProtectedRoute roles={['admin']}>
        <DashboardPage />
      </ProtectedRoute>
    } />

    {/* Admin — gestión de usuarios */}
    <Route path="/admin/usuarios" element={
      <ProtectedRoute roles={['admin']}>
        <AdminUsuariosPage />
      </ProtectedRoute>
    } />

    {/* Admin — gestión de propiedades */}
    <Route path="/admin/propiedades" element={
      <ProtectedRoute roles={['admin']}>
        <AdminPropiedadesPage />
      </ProtectedRoute>
    } />

    {/* Admin — contenido de páginas */}
    <Route path="/admin/contenido" element={
      <ProtectedRoute roles={['admin']}>
        <AdminContenidoPage />
      </ProtectedRoute>
    } />

    {/* Agente */}
    <Route path="/agente/dashboard" element={
      <ProtectedRoute roles={['agente']}>
        <DashboardPage />
      </ProtectedRoute>
    } />

    {/* Comparador — público */}
    <Route path="/comparar" element={<ComparadorPage />} />

    {/* Búsquedas guardadas — autenticado */}
    <Route path="/busquedas" element={
      <ProtectedRoute roles={['comprador', 'agente', 'admin']}>
        <BusquedasGuardadasPage />
      </ProtectedRoute>
    } />

    {/* Páginas informativas */}
    <Route path="/privacidad" element={<PrivacidadPage />} />
    <Route path="/terminos"   element={<TerminosPage />} />
    <Route path="/cookies"    element={<CookiesPage />} />
    <Route path="/nosotros"   element={<NosotrosPage />} />
    <Route path="/contacto"   element={<ContactoPage />} />

    {/* Fallback → listado público */}
    <Route path="*" element={<Navigate to="/propiedades" replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
