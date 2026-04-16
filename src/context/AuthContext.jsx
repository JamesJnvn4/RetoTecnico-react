import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/apiConfig';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Decodifica el payload del token JWT
function decodeToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    // Usamos atob para decodificar base64 (soporta caracteres latinos simples)
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload;
  } catch (err) {
    console.error('Error decodificando token:', err);
    return null;
  }
}

// Verifica si el token ha expirado
function isTokenExpired(token) {
  const payload = decodeToken(token);
  if (!payload || !payload.exp) return true;
  // payload.exp está en segundos, Date.now() en milisegundos
  return (payload.exp * 1000) < Date.now();
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const logout = useCallback(async () => {
    try {
      // Notificar al backend sobre el cierre de sesión (Opcional pero recomendado)
      await api.post('/auth/logout').catch(() => {
        // Ignoramos errores si el servidor no responde durante el logout
      });
    } finally {
      setUser(null);
      localStorage.removeItem('auth_session');
    }
  }, []);

  // Verificar sesión almacenada al cargar
  useEffect(() => {
    const stored = localStorage.getItem('auth_session');
    if (stored) {
      try {
        const session = JSON.parse(stored);
        if (session.token && !isTokenExpired(session.token)) {
          // Asegurar normalización de saldo y nivel incluso en sesiones persistidas
          const normalized = {
            ...session,
            coins: session.coins !== undefined ? session.coins : (session.plenitCoins !== undefined ? session.plenitCoins : (session.PlenitCoins || 0)),
            nivelId: session.nivelId || session.NivelId || 1
          };
          setUser(normalized);
        } else {
          localStorage.removeItem('auth_session');
        }
      } catch {
        localStorage.removeItem('auth_session');
      }
    }
    setLoading(false);
  }, []);

  // Timer para verificar expiración en background y manejar el contador
  useEffect(() => {
    if (!user?.token) return;

    const payload = decodeToken(user.token);
    if (!payload?.exp) return;

    const expirationTime = payload.exp * 1000;
    const timeLeft = expirationTime - Date.now();

    if (timeLeft <= 0) {
      logout();
      return;
    }

    // Programar logout automático cuando expire el token (30m)
    const timer = setTimeout(() => {
      setAuthError('Tu sesión ha expirado por inactividad.');
      logout();
    }, timeLeft);

    return () => clearTimeout(timer);
  }, [user, logout]);

  const login = async (identifier, password) => {
    setAuthError(null);
    try {
      const response = await api.post('/auth/login', { identifier, password });
      
      const { token, user: userData, type } = response.data;
      const payload = decodeToken(token);

      const session = {
        id: userData.id,
        name: identifier,
        displayName: userData.nombre,
        role: userData.role || (type === 'Client' ? 'Client' : 'Staff'),
        claims: payload?.claims || [], // El backend debería devolver los claims en el token
        coins: userData.plenitCoins !== undefined ? userData.plenitCoins : (userData.PlenitCoins !== undefined ? userData.PlenitCoins : 0),
        nivelId: userData.nivelId || userData.NivelId || 1,
        type: type, // 'Staff' o 'Client'
        token: token,
        expiresAt: payload ? payload.exp * 1000 : Date.now() + (30 * 60 * 1000),
      };

      setUser(session);
      localStorage.setItem('auth_session', JSON.stringify(session));

      return { success: true, role: session.role, type: session.type };
    } catch (err) {
      const message = err.response?.data?.message || 'Error de conexión con el servidor.';
      setAuthError(message);
      throw new Error(message);
    }
  };

  // Ayudantes de permisos
  const hasClaim = useCallback((claim) => {
    if (!user?.claims) return false;
    return user.claims.includes(claim);
  }, [user]);

  const hasRole = useCallback((role) => {
    if (!user?.role) return false;
    return user.role === role;
  }, [user]);

  const getSessionTimeLeft = useCallback(() => {
    if (!user?.expiresAt) return 0;
    const left = user.expiresAt - Date.now();
    return Math.max(0, Math.round(left / 60000));
  }, [user]);

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      login,
      logout,
      isAuthenticated: !!user,
      loading,
      authError,
      setAuthError,
      hasClaim,
      hasRole,
      getSessionTimeLeft,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

