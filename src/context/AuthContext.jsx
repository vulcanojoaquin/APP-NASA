import { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../services/authService';

// Contexto global de autenticación.
// Expone: user, token, loading, login(), logout() a toda la app.
const AuthContext = createContext(null);

// Clave de localStorage
const TOKEN_KEY = 'nasa_app_token';

export const AuthProvider = ({ children }) => {
  // token: se inicializa de forma "lazy" leyendo localStorage una sola vez al montar.
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  // user: vive solo en memoria. La fuente de verdad es el backend (GET /auth/me).
  const [user, setUser] = useState(null);
  // loading: indica que todavía se está hidratando la sesión (evita parpadeos/redirecciones prematuras).
  // Arranca en true SOLO si hay token que validar; sin token no hay nada que cargar.
  const [loading, setLoading] = useState(() => !!localStorage.getItem(TOKEN_KEY));

  // Al montar: si hay token guardado, recuperamos el usuario desde el backend.
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);

    // Sin token => no hay sesión que hidratar (loading ya es false).
    if (!storedToken) return;

    // Recuperamos el usuario desde el backend reutilizando el service
    // (getMe ya manda el header Bearer y lanza Error si el token no sirve).
    getMe(storedToken)
      .then((data) => setUser(data))
      .catch(() => {
        // Token vencido/manipulado: limpiamos todo para no dejar la sesión inconsistente.
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // login: persiste el token y carga user + token en estado.
  const login = (newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  };

  // logout: limpia estado y localStorage.
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook de consumo para no repetir useContext(AuthContext) en cada componente.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
