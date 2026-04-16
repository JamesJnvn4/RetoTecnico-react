import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7046/api';
const VERIFY_SSL = import.meta.env.VITE_VERIFY_SSL === 'true';

// Configuración de Axios con resiliencia y seguridad personalizada
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Nota: En navegadores, no se puede forzar NODE_TLS_REJECT_UNAUTHORIZED directamente,
  // pero esta configuración es útil si se usa en entornos de SSR o aplicaciones Electron.
  // Para la web, el usuario debe aceptar el certificado manualmente si es self-signed.
});

// Interceptor de Solicitudes (Inyectar JWT)
api.interceptors.request.use(
  (config) => {
    const session = JSON.parse(localStorage.getItem('auth_session'));
    if (session && session.token) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de Respuestas (Manejo de Errores y Resiliencia)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Lógica básica de reintento en caso de error de red (Resiliencia)
    if (error.code === 'ERR_NETWORK' && !originalRequest._retry) {
      originalRequest._retry = true;
      console.warn('Problema de red detectado, reintentando solicitud...');
      return api(originalRequest);
    }

    // Manejo de expiración de token (401)
    // No redirigir si el error viene del intento de login propiamente
    if (error.response?.status === 401 && !originalRequest.url.includes('/auth/login')) {
      console.error('Sesión expirada');
      localStorage.removeItem('auth_session');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
