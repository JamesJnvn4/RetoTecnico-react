import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../../components/ui';
import { casinosService } from '../../api/casinosService';
import { useAuth } from '../../context/AuthContext';
import { 
  History, Search, Filter, ArrowUpRight, ArrowDownRight, 
  Coins, Download, Calendar, User, Loader2, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Movimientos = () => {
  const { user } = useAuth();
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [stats, setStats] = useState({ ingresos: 0, egresos: 0 });

  const isAdmin = user?.role === 'Admin';
  const isWorker = user?.role === 'User';
  const showGlobal = isAdmin || isWorker;

  const fetchMovimientos = async () => {
    setLoading(true);
    try {
      // Si es Admin/Staff, traemos todo. Si es Cliente, solo lo suyo.
      const data = await casinosService.getMovimientos(showGlobal ? null : user.id);
      setMovimientos(data);
      
      // Calcular estadísticas rápidas
      const ing = data.reduce((acc, m) => m.cantidad > 0 ? acc + m.cantidad : acc, 0);
      const egr = data.reduce((acc, m) => m.cantidad < 0 ? acc + Math.abs(m.cantidad) : acc, 0);
      setStats({ ingresos: ing, egresos: egr });
    } catch (err) {
      console.error('Error fetching movimientos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovimientos();
  }, [user]);

  const filteredMovimientos = movimientos.filter(m => {
    const matchesSearch = 
      m.motivo.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (m.clienteNombre && m.clienteNombre.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesTipo = filtroTipo === 'Todos' || 
      (filtroTipo === 'Ingresos' && m.cantidad > 0) || 
      (filtroTipo === 'Egresos' && m.cantidad < 0);
    
    return matchesSearch && matchesTipo;
  });

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-PE', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-2xl font-bold">Historial de Movimientos</h1>
          <p className="text-muted">
            {showGlobal 
              ? 'Registro global de transacciones de PlenitCoins en el casino' 
              : 'Registro detallado de tus ganancias y canjes'
            }
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" onClick={fetchMovimientos} style={{ borderRadius: '12px' }}>
                <RefreshCw size={18} className={loading ? 'spin' : ''} />
            </Button>
            <Button style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px' }}>
                <Download size={18} /> Exportar
            </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-5" style={{ marginBottom: '2rem' }}>
        <Card style={{ borderLeft: '4px solid var(--primary-color)' }}>
            <div className="flex-between">
                <div>
                    <p className="text-xs font-bold text-muted">MOVIMIENTOS TOTALES</p>
                    <p className="text-2xl font-black mt-1">{movimientos.length}</p>
                </div>
                <History className="text-primary" style={{ opacity: 0.5 }} />
            </div>
        </Card>
        <Card style={{ borderLeft: '4px solid #22c55e' }}>
            <div className="flex-between">
                <div>
                    <p className="text-xs font-bold text-muted">TOTAL INGRESOS (+)</p>
                    <p className="text-2xl font-black mt-1" style={{ color: '#22c55e' }}>🪙 {stats.ingresos.toLocaleString()}</p>
                </div>
                <ArrowUpRight style={{ color: '#22c55e', opacity: 0.5 }} />
            </div>
        </Card>
        <Card style={{ borderLeft: '4px solid #ef4444' }}>
            <div className="flex-between">
                <div>
                    <p className="text-xs font-bold text-muted">TOTAL EGRESOS (-)</p>
                    <p className="text-2xl font-black mt-1" style={{ color: '#ef4444' }}>🪙 {stats.egresos.toLocaleString()}</p>
                </div>
                <ArrowDownRight style={{ color: '#ef4444', opacity: 0.5 }} />
            </div>
        </Card>
      </div>

      {/* Filtros */}
      <Card style={{ marginBottom: '1.5rem', backdropFilter: 'blur(10px)' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder={showGlobal ? "Buscar por motivo o cliente..." : "Buscar por motivo..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem', borderRadius: '12px' }}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['Todos', 'Ingresos', 'Egresos'].map(tipo => (
              <button
                key={tipo}
                onClick={() => setFiltroTipo(tipo)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '10px',
                  border: `1px solid ${filtroTipo === tipo ? 'var(--primary-color)' : 'var(--border-color)'}`,
                  backgroundColor: filtroTipo === tipo ? 'var(--primary-light)' : 'transparent',
                  color: filtroTipo === tipo ? 'var(--primary-color)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  transition: 'all 0.2s ease'
                }}
              >
                {tipo}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Tabla de Movimientos */}
      <Card style={{ padding: 0, overflow: 'hidden', borderRadius: '16px' }}>
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader2 size={32} className="spin text-primary" style={{ margin: '0 auto 1rem' }} />
            <p className="text-muted font-bold">Cargando transacciones...</p>
          </div>
        ) : filteredMovimientos.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <History size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
            <p className="text-muted font-bold">No se encontraron movimientos registrados</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'rgba(var(--primary-color-rgb), 0.03)' }}>
                {showGlobal && <th>Cliente</th>}
                <th>Detalle / Motivo</th>
                <th>Fecha</th>
                <th>Tipo</th>
                <th style={{ textAlign: 'right' }}>Cantidad</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredMovimientos.map((m, idx) => {
                  const isIngreso = m.cantidad > 0;
                  return (
                    <motion.tr 
                      key={m.id || idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      className="hover-row"
                      style={{ height: '70px' }}
                    >
                      {showGlobal && (
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                             <div style={{ 
                               width: '32px', height: '32px', borderRadius: '50%', 
                               backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)',
                               display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 900
                             }}>
                                {m.clienteNombre?.[0] || 'U'}
                             </div>
                             <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{m.clienteNombre}</span>
                          </div>
                        </td>
                      )}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ 
                            padding: '0.5rem', borderRadius: '10px', 
                            backgroundColor: isIngreso ? '#22c55e15' : '#ef444415',
                            color: isIngreso ? '#22c55e' : '#ef4444'
                          }}>
                            {isIngreso ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                          </div>
                          <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{m.motivo}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          <Calendar size={14} />
                          {formatDate(m.fecha)}
                        </div>
                      </td>
                      <td>
                        <Badge type={isIngreso ? 'success' : m.tipo === 'Canje' ? 'danger' : 'info'} style={{ fontSize: '0.7rem' }}>
                          {m.tipo?.toUpperCase() || (isIngreso ? 'INGRESO' : 'EGRESO')}
                        </Badge>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ 
                          display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                          color: isIngreso ? '#22c55e' : '#ef4444',
                          fontWeight: 900, fontSize: '1.1rem'
                        }}>
                          {isIngreso ? '+' : ''}{m.cantidad.toLocaleString()}
                          <Coins size={16} />
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

export default Movimientos;
