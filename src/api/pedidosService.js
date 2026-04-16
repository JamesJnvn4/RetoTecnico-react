import api from './apiConfig';

export const ESTADOS_PEDIDO = [
  { value: 'Pendiente', label: 'Pendiente', color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.15)' },
  { value: 'En Preparación', label: 'En Preparación', color: '#3b82f6', bgColor: 'rgba(59, 130, 246, 0.15)' },
  { value: 'Entregado', label: 'Entregado', color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.15)' },
  { value: 'Anulado', label: 'Anulado', color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.15)' },
];

export const pedidosService = {
  // Obtener todos los pedidos
  getAll: async (filtros = {}) => {
    // Los filtros se envían como query params
    const response = await api.get('/pedidos', { params: filtros });
    return response.data;
  },

  // Obtener pedido por ID
  getById: async (id) => {
    const response = await api.get(`/pedidos/${id}`);
    return response.data;
  },

  // Crear nuevo pedido
  create: async (data) => {
    // La API espera productoId y cantidad
    const response = await api.post('/pedidos', data);
    return response.data;
  },

  // Actualizar estado del pedido (Solo Admin/User/Staff)
  updateEstado: async (pedidoId, nuevoEstado) => {
    const response = await api.put(`/pedidos/${pedidoId}`, { estado: nuevoEstado });
    return response.data;
  },

  // Anular pedido (Eliminación lógica en el backend)
  anular: async (pedidoId) => {
    const response = await api.delete(`/pedidos/${pedidoId}`);
    return response.data;
  },

  // Estadísticas rápidas para el dashboard
  getEstadisticas: async () => {
    const response = await api.get('/pedidos/estadisticas');
    return response.data;
  },
};

