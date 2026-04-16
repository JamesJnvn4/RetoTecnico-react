import React, { useEffect, useState } from 'react';
import { Card, Button, Badge } from '../../components/ui';
import { pedidosService, ESTADOS_PEDIDO } from '../../api/pedidosService';
import { useConfirm } from '../../components/ConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { 
  Search, Package, Plus, Eye, Clock, CheckCircle2, XCircle, 
  Loader2, ChevronDown, AlertTriangle, Filter, CreditCard, Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const PedidosList = () => {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [stats, setStats] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const confirm = useConfirm();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isClient = user?.role === 'Client';
  const isAdmin = user?.role === 'Admin';
  const isStaff = user?.role === 'Staff';
  const canManageStatus = isAdmin || isStaff;

  useEffect(() => {
    loadPedidos();
    loadStats();
  }, [filtroEstado, searchTerm]);

  const loadPedidos = async () => {
    setLoading(true);
    try {
      const filtros = {
        estado: filtroEstado,
        busqueda: searchTerm,
      };

      // Clientes solo ven sus propios pedidos (filtrar por su ID único)
      if (isClient) {
        filtros.clienteId = user.id;
      }

      const data = await pedidosService.getAll(filtros);
      
      // Normalización resiliente (PascalCase -> camelCase y mapeo de campos específicos)
      const normalized = data.map(p => ({
        ...p,
        id: p.id || p.Id,
        numeroPedido: p.numeroPedido || p.NumeroPedido,
        clienteNombre: p.clienteNombre || p.ClienteNombre,
        clienteTarjeta: p.clienteTarjeta || p.tarjetaID || p.TarjetaID || p.ClienteTarjeta,
        totalCoins: p.totalCoins !== undefined ? p.totalCoins : (p.TotalCoins || 0),
        estado: p.estado || p.Estado,
        fechaCreacion: p.fechaCreacion || p.FechaCreacion,
        fechaActualizacion: p.fechaActualizacion || p.FechaActualizacion,
        items: (p.items || []).map(item => ({
          ...item,
          nombre: item.nombre || item.productoNombre || item.ProductoNombre || 'Producto',
          cantidad: item.cantidad || item.Cantidad || 1,
          precioCoins: item.precioCoins !== undefined ? item.precioCoins : (item.precioCoinsUnitario !== undefined ? item.precioCoinsUnitario : (item.PrecioCoinsUnitario || 0))
        }))
      }));

      setPedidos(normalized);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await pedidosService.getEstadisticas();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateEstado = async (pedidoId, nuevoEstado) => {
    const estadoLabel = ESTADOS_PEDIDO.find(e => e.value === nuevoEstado)?.label || nuevoEstado;
    const accepted = await confirm({
      title: 'Cambiar Estado',
      message: `¿Confirmas cambiar el estado de este pedido a "${estadoLabel}"?`,
      confirmText: 'Confirmar',
    });

    if (accepted) {
      setUpdatingId(pedidoId);
      try {
        await pedidosService.updateEstado(pedidoId, nuevoEstado, user.displayName || user.name);
        await loadPedidos();
        await loadStats();
      } catch (err) {
        alert(err.message);
      } finally {
        setUpdatingId(null);
      }
    }
  };

  const handleAnular = async (pedidoId) => {
    const accepted = await confirm({
      title: '⚠ Anular Pedido',
      message: '¿Estás seguro de anular este pedido? Esta acción no se puede deshacer.',
      confirmText: 'Sí, Anular',
      type: 'danger',
    });

    if (accepted) {
      setUpdatingId(pedidoId);
      try {
        await pedidosService.anular(pedidoId);
        await loadPedidos();
        await loadStats();
      } catch (err) {
        alert(err.message);
      } finally {
        setUpdatingId(null);
      }
    }
  };

  const getEstadoConfig = (estado) => {
    return ESTADOS_PEDIDO.find(e => e.value === estado) || ESTADOS_PEDIDO[0];
  };

  const getEstadoIcon = (estado) => {
    switch (estado) {
      case 'Pendiente': return <Clock size={14} />;
      case 'En Preparación': return <Loader2 size={14} />;
      case 'Entregado': return <CheckCircle2 size={14} />;
      case 'Anulado': return <XCircle size={14} />;
      default: return <Clock size={14} />;
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-2xl font-bold">
            {isClient ? 'Mis Pedidos' : 'Gestión de Pedidos'}
          </h1>
          <p className="text-muted">
            {isClient 
              ? 'Historial de tus canjes y estado de entrega' 
              : isStaff 
                ? 'Administra el estado de entrega de los pedidos'
                : 'Control total de pedidos del sistema'
            }
          </p>
        </div>
        {isAdmin && (
          <Button 
            onClick={() => navigate('/pedidos/nuevo')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px', padding: '0.75rem 1.5rem' }}
          >
            <Plus size={18} />
            Nuevo Pedido
          </Button>
        )}
      </div>

      {/* Stats Cards (Solo Admin/Worker) */}
      {!isClient && stats && (
        <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '2rem' }}>
          {[
            { label: 'Pendientes', value: stats.pendientes, color: '#f59e0b', icon: <Clock size={20} /> },
            { label: 'En Preparación', value: stats.enPreparacion, color: '#3b82f6', icon: <Loader2 size={20} /> },
            { label: 'Entregados', value: stats.entregados, color: '#22c55e', icon: <CheckCircle2 size={20} /> },
            { label: 'Anulados', value: stats.anulados, color: '#ef4444', icon: <XCircle size={20} /> },
          ].map((stat) => (
            <div key={stat.label}>
              <Card 
                style={{ cursor: 'pointer', borderLeft: `4px solid ${stat.color}`, transition: 'all 0.2s ease' }}
                onClick={() => setFiltroEstado(filtroEstado === stat.label ? 'Todos' : stat.label)}
              >
                <div className="flex-between">
                  <div>
                    <p className="text-xs text-muted font-bold" style={{ margin: 0, letterSpacing: '0.03em' }}>{stat.label.toUpperCase()}</p>
                    <p className="text-2xl font-black" style={{ margin: '0.25rem 0 0', color: stat.color }}>{stat.value}</p>
                  </div>
                  <div style={{ color: stat.color, opacity: 0.6 }}>{stat.icon}</div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* Filtros */}
      <Card style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder={isClient ? "Buscar por número de pedido..." : "Buscar por Nro. pedido, cliente o tarjeta..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem', borderRadius: '0.75rem' }}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Filter size={16} className="text-muted" />
            {['Todos', ...ESTADOS_PEDIDO.map(e => e.value)].map((estado) => {
              const isActive = filtroEstado === estado;
              const config = ESTADOS_PEDIDO.find(e => e.value === estado);
              return (
                <button
                  key={estado}
                  onClick={() => setFiltroEstado(estado)}
                  style={{
                    padding: '0.4rem 0.75rem',
                    borderRadius: '8px',
                    border: `1px solid ${isActive ? (config?.color || 'var(--primary-color)') : 'var(--border-color)'}`,
                    backgroundColor: isActive ? (config?.bgColor || 'var(--primary-light)') : 'transparent',
                    color: isActive ? (config?.color || 'var(--primary-color)') : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    fontFamily: 'var(--font-sans)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {estado}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Tabla de Pedidos */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="flex-center py-10 text-muted" style={{ gap: '0.75rem' }}>
            <Loader2 size={20} className="spin" />
            Cargando pedidos...
          </div>
        ) : pedidos.length === 0 ? (
          <div className="flex-center py-10" style={{ flexDirection: 'column', gap: '1rem' }}>
            <Package size={48} style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
            <p className="text-muted font-bold">No se encontraron pedidos</p>
            {isClient && (
              <Button variant="secondary" onClick={() => navigate('/catalogo')} style={{ borderRadius: '10px' }}>
                Ir al Catálogo
              </Button>
            )}
          </div>
        ) : (
          <table style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Nro. Pedido</th>
                {!isClient && <th>Cliente</th>}
                <th>Items</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Fecha</th>
                {canManageStatus && <th style={{ textAlign: 'right' }}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {pedidos.map((pedido) => {
                const estadoConfig = getEstadoConfig(pedido.estado);
                const isExpanded = expandedId === pedido.id;
                const isUpdating = updatingId === pedido.id;

                return (
                  <React.Fragment key={pedido.id}>
                    <tr 
                      style={{ cursor: 'pointer', transition: 'background 0.15s ease' }}
                      onClick={() => setExpandedId(isExpanded ? null : pedido.id)}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ 
                            width: '36px', height: '36px', borderRadius: '10px', 
                            backgroundColor: estadoConfig.bgColor, color: estadoConfig.color,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                          }}>
                            <Package size={18} />
                          </div>
                          <div>
                            <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>{pedido.numeroPedido}</p>
                            <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              Por: {pedido.creadoPorNombre}
                            </p>
                          </div>
                        </div>
                      </td>
                      
                      {!isClient && (
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <CreditCard size={14} className="text-muted" />
                            <div>
                              <p style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem' }}>{pedido.clienteNombre}</p>
                              <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                {pedido.clienteTarjeta}
                              </p>
                            </div>
                          </div>
                        </td>
                      )}

                      <td>
                        <span className="text-sm">
                          {pedido.items.length} {pedido.items.length === 1 ? 'producto' : 'productos'}
                        </span>
                        <ChevronDown 
                          size={14} 
                          style={{ 
                            marginLeft: '0.3rem', verticalAlign: 'middle', color: 'var(--text-muted)',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', 
                            transition: 'transform 0.2s ease' 
                          }} 
                        />
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Coins size={14} style={{ color: 'var(--primary-color)' }} />
                          <span style={{ fontWeight: 800, fontSize: '1rem' }}>{(pedido.totalCoins || 0).toLocaleString()}</span>
                        </div>
                      </td>

                      <td>
                        <span style={{ 
                          display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                          padding: '0.3rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                          backgroundColor: estadoConfig.bgColor, color: estadoConfig.color,
                          border: `1px solid ${estadoConfig.color}33`
                        }}>
                          {getEstadoIcon(pedido.estado)}
                          {pedido.estado}
                        </span>
                      </td>

                      <td>
                        <div>
                          <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 500 }}>{formatDate(pedido.fechaCreacion)}</p>
                          {pedido.fechaCreacion !== pedido.fechaActualizacion && (
                            <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                              Act: {formatDate(pedido.fechaActualizacion)}
                            </p>
                          )}
                        </div>
                      </td>

                      {canManageStatus && (
                        <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                          {pedido.estado !== 'Entregado' && pedido.estado !== 'Anulado' && (
                            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                              {pedido.estado === 'Pendiente' && (
                                <Button 
                                  size="sm"
                                  variant="secondary"
                                  disabled={isUpdating}
                                  onClick={() => handleUpdateEstado(pedido.id, 'En Preparación')}
                                  style={{ borderRadius: '8px', fontSize: '0.7rem', padding: '0.35rem 0.6rem' }}
                                >
                                  Preparar
                                </Button>
                              )}
                              {(pedido.estado === 'Pendiente' || pedido.estado === 'En Preparación') && (
                                <Button 
                                  size="sm"
                                  disabled={isUpdating}
                                  onClick={() => handleUpdateEstado(pedido.id, 'Entregado')}
                                  style={{ borderRadius: '8px', fontSize: '0.7rem', padding: '0.35rem 0.6rem', backgroundColor: '#22c55e' }}
                                >
                                  <CheckCircle2 size={12} style={{ marginRight: '0.25rem' }} />
                                  Entregar
                                </Button>
                              )}
                              {isAdmin && (
                                <Button 
                                  size="sm"
                                  variant="secondary"
                                  disabled={isUpdating}
                                  onClick={() => handleAnular(pedido.id)}
                                  style={{ borderRadius: '8px', fontSize: '0.7rem', padding: '0.35rem 0.6rem', color: '#ef4444', borderColor: '#ef4444' }}
                                >
                                  <XCircle size={12} />
                                </Button>
                              )}
                            </div>
                          )}
                          {pedido.estado === 'Entregado' && (
                            <span className="text-xs text-muted" style={{ fontStyle: 'italic' }}>Completado</span>
                          )}
                          {pedido.estado === 'Anulado' && (
                            <span className="text-xs" style={{ color: '#ef4444', fontStyle: 'italic' }}>Anulado</span>
                          )}
                        </td>
                      )}
                    </tr>

                    {/* Detalle expandible */}
                    <AnimatePresence>
                      {isExpanded && (
                        <tr>
                          <td colSpan={canManageStatus ? (isClient ? 6 : 7) : (isClient ? 5 : 6)} style={{ padding: 0 }}>
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              style={{ overflow: 'hidden' }}
                            >
                              <div style={{ 
                                padding: '1.25rem 1.5rem', 
                                backgroundColor: 'var(--background-color)', 
                                borderTop: '1px solid var(--border-color)',
                                borderBottom: '1px solid var(--border-color)',
                              }}>
                                <p className="text-xs font-bold text-muted" style={{ margin: '0 0 0.75rem', letterSpacing: '0.05em' }}>
                                  DETALLE DEL PEDIDO
                                </p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                  {pedido.items.map((item, idx) => (
                                    <div key={idx} style={{ 
                                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                      padding: '0.75rem 1rem', borderRadius: '10px', 
                                      backgroundColor: 'var(--card-background)', border: '1px solid var(--border-color)'
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ 
                                          width: '32px', height: '32px', borderRadius: '8px', 
                                          backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)',
                                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800
                                        }}>
                                          {item.cantidad}x
                                        </div>
                                        <span className="font-bold text-sm">{item.nombre}</span>
                                      </div>
                                      <span className="font-black" style={{ color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <Coins size={14} />
                                        {((item.precioCoins || 0) * (item.cantidad || 1)).toLocaleString()}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                                <div style={{ 
                                  display: 'flex', justifyContent: 'flex-end', 
                                  marginTop: '0.75rem', paddingTop: '0.75rem', 
                                  borderTop: '1px dashed var(--border-color)' 
                                }}>
                                  <span className="font-black text-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Total: <Coins size={20} /> {(pedido.totalCoins || 0).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default PedidosList;
