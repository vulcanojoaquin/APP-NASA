import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Envuelve rutas que requieren sesión. Si no hay usuario, redirige al login.
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Mientras se valida el token guardado no decidimos todavía (evita un
  // parpadeo que mandaría al login a un usuario que en realidad sí tiene sesión).
  if (loading) return null;

  // Sin sesión → al login. replace: no deja la ruta protegida en el historial.
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

export default ProtectedRoute;
