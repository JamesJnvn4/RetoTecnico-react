import api from './apiConfig';

const USE_MOCK = false; // DESACTIVADO PARA INTEGRACIÓN CON API C#

// Niveles de Fidelidad (Mantenemos para UI, pero los datos vienen del backend)
export const NIVELES = [
  { id: 1, nombre: 'Bronce', requisito: 0, color: '#cd7f32', multiplicador: 1 },
  { id: 2, nombre: 'Plata', requisito: 5000, color: '#c0c0c0', multiplicador: 1.2 },
  { id: 3, nombre: 'Oro', requisito: 15000, color: '#ffd700', multiplicador: 1.5 },
  { id: 4, nombre: 'Platino', requisito: 50000, color: '#e5e4e2', multiplicador: 2 },
];

export const CATEGORIAS = ['Comida', 'Bebida', 'Créditos', 'Premios', 'Experiencias'];

export const casinosService = {
  // --- CLIENTES ---
  getClientes: async () => {
    const response = await api.get('/clientes?incluirInactivos=true');
    return response.data.map(c => ({
      ...c,
      id: c.id || c.Id,
      nombre: c.nombre || c.Nombre,
      tarjetaID: c.tarjetaID || c.TarjetaID,
      coins: c.coins !== undefined ? c.coins : (c.plenitCoins !== undefined ? c.plenitCoins : (c.PlenitCoins !== undefined ? c.PlenitCoins : c.Coins)),
      nivelId: c.nivelId || c.NivelId || 1,
      activo: c.activo !== undefined ? c.activo : (c.Activo !== undefined ? c.Activo : true)
    }));
  },

  getClienteById: async (id) => {
    const response = await api.get(`/clientes/${id}`);
    const c = response.data;
    if (!c) return null;
    return {
      ...c,
      id: c.id || c.Id,
      nombre: c.nombre || c.Nombre,
      tarjetaID: c.tarjetaID || c.TarjetaID,
      coins: c.coins !== undefined ? c.coins : (c.plenitCoins !== undefined ? c.plenitCoins : (c.PlenitCoins !== undefined ? c.PlenitCoins : c.Coins)),
      nivelId: c.nivelId || c.NivelId || 1,
      activo: c.activo !== undefined ? c.activo : (c.Activo !== undefined ? c.Activo : true)
    };
  },

  getClienteByTarjeta: async (tarjetaID) => {
    const response = await api.get(`/clientes/tarjeta/${tarjetaID}`);
    const c = response.data;
    if (!c) return null;
    return {
      ...c,
      id: c.id || c.Id,
      nombre: c.nombre || c.Nombre,
      tarjetaID: c.tarjetaID || c.TarjetaID,
      coins: c.coins !== undefined ? c.coins : (c.plenitCoins !== undefined ? c.plenitCoins : (c.PlenitCoins !== undefined ? c.PlenitCoins : c.Coins)),
      nivelId: c.nivelId || c.NivelId || 1,
      activo: c.activo !== undefined ? c.activo : (c.Activo !== undefined ? c.Activo : true)
    };
  },

  // Ajuste manual de puntos (Solo Staff/Admin)
  ajustarPuntos: async (clienteId, cantidad, motivo) => {
    const response = await api.post(`/clientes/${clienteId}/ajustar-puntos`, { cantidad, motivo });
    return response.data;
  },

  // Reclamo de premios (El hash se maneja y valida en el Backend)
  claimReward: async (data) => {
    // Data: { tarjetaID, cantidad }
    const response = await api.post('/clientes/claim-reward', data);
    return response.data;
  },

  // --- CRUD DE CLIENTES ---
  createCliente: async (data) => {
    // Normalización para el backend DTO (PascalCase)
    const payload = {
      Nombre: data.nombre,
      TarjetaID: data.tarjetaID,
      Email: data.email,
      Password: data.password,
      Activo: data.activo !== undefined ? data.activo : true
    };
    const response = await api.post('/clientes', payload);
    return response.data;
  },

  updateCliente: async (id, data) => {
    // Normalización para el backend DTO (PascalCase)
    const payload = {
      Id: parseInt(id),
      Nombre: data.nombre,
      TarjetaID: data.tarjetaID,
      Email: data.email,
      Password: data.password,
      Activo: data.activo !== undefined ? data.activo : true
    };
    const response = await api.put(`/clientes/${id}`, payload);
    return response.data;
  },

  deleteCliente: async (id) => {
    const response = await api.delete(`/clientes/${id}`);
    return response.data;
  },

  // --- CATALOGO (CRUD) ---
  // Helper de normalización (PascalCase/camelCase)
  _normalizeProducto: (p) => ({
    id: p.id || p.Id,
    nombre: p.nombre || p.Nombre,
    descripcion: p.descripcion || p.Descripcion,
    precio: p.precio !== undefined ? p.precio : (p.precioCoins !== undefined ? p.precioCoins : p.Precio),
    categoria: p.categoria || p.Categoria,
    imagen: p.imagen || p.imagenURL || p.Imagen,
    stock: p.stock !== undefined ? p.stock : p.Stock,
    nivelMinimo: p.nivelMinimo !== undefined ? p.nivelMinimo : (p.nivelMinimoId !== undefined ? p.nivelMinimoId : p.NivelMinimo),
    activo: p.activo !== undefined ? p.activo : p.Activo
  }),

  getProductos: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.categoria && filters.categoria !== 'Todas') params.append('categoria', filters.categoria);
    if (filters.busqueda) params.append('busqueda', filters.busqueda);
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get(`/productos${query}`);
    return response.data.map(casinosService._normalizeProducto);
  },

  getAllProductos: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.categoria && filters.categoria !== 'Todas') params.append('categoria', filters.categoria);
    if (filters.busqueda) params.append('busqueda', filters.busqueda);
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await api.get(`/productos/all${query}`);
    return response.data.map(casinosService._normalizeProducto);
  },

  getProductoById: async (id) => {
    const response = await api.get(`/productos/${id}`);
    const p = response.data;
    if (!p) return null;
    return {
      id: p.id || p.Id,
      nombre: p.nombre || p.Nombre,
      descripcion: p.descripcion || p.Descripcion,
      precio: p.precio !== undefined ? p.precio : (p.precioCoins !== undefined ? p.precioCoins : p.Precio),
      categoria: p.categoria || p.Categoria,
      imagen: p.imagen || p.imagenURL || p.Imagen,
      stock: p.stock !== undefined ? p.stock : p.Stock,
      nivelMinimo: p.nivelMinimo !== undefined ? p.nivelMinimo : (p.nivelMinimoId !== undefined ? p.nivelMinimoId : p.NivelMinimo),
      activo: p.activo !== undefined ? p.activo : p.Activo
    };
  },

  createProducto: async (data) => {
    // Mapeo estricto al DTO SaveProductoRequest de C# (PascalCase)
    const payload = {
      Id: data.Id || data.id || 0,
      Nombre: data.nombre || data.Nombre,
      Descripcion: data.descripcion || data.Descripcion,
      PrecioCoins: parseInt(data.precio || data.PrecioCoins || 0),
      Categoria: data.categoria || data.Categoria,
      Stock: parseInt(data.stock || data.Stock || 0),
      ImagenURL: data.imagen || data.ImagenURL || '',
      NivelMinimoId: parseInt(data.nivelMinimo || data.NivelMinimoId || 1),
      Activo: data.activo !== undefined ? data.activo : (data.Activo !== undefined ? data.Activo : true)
    };
    const response = await api.post('/productos', payload);
    return response.data;
  },

  updateProducto: async (id, data) => {
    // Para el backend C#, crear y actualizar usan POST /api/productos
    // Si Id > 0, el servidor sabe que es una actualización
    const payload = {
      Id: id,
      Nombre: data.nombre || data.Nombre,
      Descripcion: data.descripcion || data.Descripcion,
      PrecioCoins: parseInt(data.precio || data.PrecioCoins || 0),
      Categoria: data.categoria || data.Categoria,
      Stock: parseInt(data.stock || data.Stock || 0),
      ImagenURL: data.imagen || data.ImagenURL || '',
      NivelMinimoId: parseInt(data.nivelMinimo || data.NivelMinimoId || 1),
      Activo: data.activo !== undefined ? data.activo : (data.Activo !== undefined ? data.Activo : true)
    };
    const response = await api.post('/productos', payload);
    return response.data;
  },

  deleteProducto: async (id) => {
    const response = await api.delete(`/productos/${id}`);
    return response.data;
  },

  realizarCanje: async (clienteId, productoId) => {
    // El backend espera productoId, cantidad y clienteId (opcional para staff)
    const response = await api.post('/pedidos', { 
      productoId, 
      cantidad: 1,
      clienteId: parseInt(clienteId)
    });
    return response.data;
  },

  // Simulación de "Ganancia" (Juego)
  // En producción, esto se llamaría directamente al backend tras validar el juego
  simularGanancia: async (clienteId) => {
    const premios = [10, 50, 100, 500, 1000];
    const ganado = premios[Math.floor(Math.random() * premios.length)];
    return await casinosService.ajustarPuntos(clienteId, ganado, 'Ganancia en Máquina Tragamonedas (Prueba)');
  },

  // --- MOVIMIENTOS ---
  getMovimientos: async (clienteId = null) => {
    const url = clienteId ? `/clientes/${clienteId}/movimientos` : '/clientes/movimientos';
    const response = await api.get(url);
    return response.data.map(m => ({
      ...m,
      id: m.id || m.Id,
      tipo: m.tipo || m.Tipo,
      cantidad: m.cantidad !== undefined ? m.cantidad : (m.monto !== undefined ? m.monto : (m.Cantidad || 0)),
      motivo: m.motivo || m.Motivo || 'Sin motivo especificado',
      fecha: m.fecha || m.fechaCreacion || m.Fecha,
      clienteNombre: m.clienteNombre || m.ClienteNombre || 'Usuario'
    }));
  },

  // --- GESTIÓN DE PERSONAL (STAFF/ADMIN) ---
  getPersonal: async () => {
    const response = await api.get('/usuarios');
    return response.data.map(u => ({
      ...u,
      id: u.id || u.Id,
      nombre: u.nombre || u.Nombre,
      usuario: u.usuario || u.Usuario || u.name || u.Email || '', // Mapeo flexible
      role: u.role || u.Role,
      activo: u.activo !== undefined ? u.activo : (u.Activo !== undefined ? u.Activo : true)
    }));
  },

  createPersonal: async (data) => {
    const payload = {
      Nombre: data.nombre,
      Usuario: data.usuario,
      Password: data.password,
      Role: data.role || 'Staff',
      Activo: data.activo ? 1 : 0
    };
    const response = await api.post('/usuarios', payload);
    return response.data;
  },

  updatePersonal: async (id, data) => {
    const payload = {
      Id: parseInt(id),
      Nombre: data.nombre,
      Usuario: data.usuario,
      Password: data.password || undefined, // Solo si se cambia
      Role: data.role,
      Activo: data.activo ? 1 : 0
    };
    const response = await api.put(`/usuarios/${id}`, payload);
    return response.data;
  },

  togglePersonal: async (id) => {
    // Delete toggle: Activa o desactiva la cuenta
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
  }
};

