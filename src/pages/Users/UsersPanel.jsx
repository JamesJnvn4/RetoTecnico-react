import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../components/ConfirmModal';
import { UserPlus, Search, Coins, TrendingUp, CreditCard, Award, ArrowUpRight, ArrowDownRight, X, Edit3, Trash2, Mail, Hash, Loader2, CheckCircle2, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { casinosService, NIVELES } from '../../api/casinosService';

const StaffAdminPanel = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [clientes, setClientes] = useState([]);
  const confirm = useConfirm();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Point Adjustment State
  const [adjustingClient, setAdjustingClient] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  // Cliente CRUD navigation
  const openCreateModal = () => navigate('/usuarios/nuevo');
  const openEditModal = (cliente) => navigate(`/usuarios/editar/${cliente.id}`);

  const fetchClientes = async () => {
    try {
      setLoading(true);
      const data = await casinosService.getClientes();
      setClientes(data);
    } catch (err) {
      console.error('Error fetching clientes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const handleAdjustPoints = async (e) => {
    e.preventDefault();
    if (!adjustingClient || !adjustAmount) return;

    setLoading(true);
    try {
      await casinosService.ajustarPuntos(
        adjustingClient.id, 
        parseInt(adjustAmount), 
        adjustReason || 'Ajuste manual administrativo'
      );
      await fetchClientes();
      setAdjustingClient(null);
      setAdjustAmount('');
      setAdjustReason('');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteCliente = async (cliente) => {
    if (await confirm({
      title: '¿Eliminar Cliente?',
      message: `¿Estás seguro de que deseas eliminar a ${cliente.nombre}? Esta acción ocultará al cliente del sistema.`,
      confirmText: 'Sí, Eliminar',
      type: 'danger'
    })) {
      setLoading(true);
      try {
        await casinosService.deleteCliente(cliente.id);
        await fetchClientes();
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredClientes = clientes.filter(c => 
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.tarjetaID.includes(searchTerm)
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-2xl font-bold">Gestión de Clientes</h1>
          <p className="text-muted">Administración de tarjetas y ajuste de PlenitCoins</p>
        </div>
        <Button onClick={openCreateModal} className="flex-center gap-2">
           <UserPlus size={18} /> Nuevo Cliente
        </Button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-3 gap-5" style={{ marginBottom: '2rem' }}>
        <Card style={{ background: 'linear-gradient(135deg, var(--primary-color)08, var(--primary-color)15)', borderLeft: '4px solid var(--primary-color)' }}>
          <div className="flex-between">
            <div>
              <p className="text-xs font-bold text-muted" style={{ letterSpacing: '0.05em' }}>TOTAL CLIENTES</p>
              <p className="text-3xl font-black mt-2">{clientes.length}</p>
            </div>
            <Users size={24} className="text-primary" style={{ opacity: 0.5 }} />
          </div>
        </Card>
        <Card style={{ background: 'linear-gradient(135deg, var(--green-500)08, var(--green-500)15)', borderLeft: '4px solid var(--green-500)' }}>
          <div className="flex-between">
            <div>
              <p className="text-xs font-bold text-muted" style={{ letterSpacing: '0.05em' }}>CUENTAS ACTIVAS</p>
              <p className="text-3xl font-black mt-2">{clientes.filter(c => c.activo !== false).length}</p>
            </div>
            <CheckCircle2 size={24} style={{ color: 'var(--green-500)', opacity: 0.5 }} />
          </div>
        </Card>
        <Card style={{ background: 'linear-gradient(135deg, #ffd70008, #ffd70015)', borderLeft: '4px solid #ffd700' }}>
          <div className="flex-between">
            <div>
              <p className="text-xs font-bold text-muted" style={{ letterSpacing: '0.05em' }}>COINS EN CIRCULACIÓN</p>
              <p className="text-3xl font-black mt-2">
                {clientes.reduce((acc, c) => acc + (c.coins || 0), 0).toLocaleString()}
              </p>
            </div>
            <Coins size={24} style={{ color: '#ffd700', opacity: 0.5 }} />
          </div>
        </Card>
      </div>

      <Card style={{ marginBottom: '2rem', backdropFilter: 'blur(10px)', backgroundColor: 'rgba(var(--card-background-rgb), 0.8)' }}>
         <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
               <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
               <input 
                  type="text" 
                  placeholder="Buscar por Nombre o Tarjeta ID..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '2.5rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}
               />
            </div>
            <div style={{ backgroundColor: 'var(--background-color)', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
               <p className="text-xs font-bold text-muted" style={{ margin: 0 }}>{filteredClientes.length} RESULTADOS</p>
            </div>
         </div>
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden', borderRadius: '16px' }}>
        <table style={{ width: '100%' }}>
          <thead>
            <tr style={{ backgroundColor: 'rgba(var(--primary-color-rgb), 0.03)' }}>
              <th>Cliente / Tarjeta</th>
              <th>Estado</th>
              <th>Nivel</th>
              <th>Saldo PlenitCoins</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filteredClientes.map((c, idx) => {
                const nivel = NIVELES.find(n => n.id === c.nivelId) || NIVELES[0];
                const isActive = c.activo !== false;
                return (
                  <motion.tr 
                    key={c.id} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    style={{ height: '75px' }} 
                    className="hover-row"
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <div style={{ 
                            width: '42px', height: '32px', borderRadius: '8px', 
                            background: isActive ? 'linear-gradient(135deg, var(--primary-color), #b91c1c)' : '#4b5563', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                            boxShadow: isActive ? '0 4px 12px rgba(220, 38, 38, 0.2)' : 'none'
                          }}>
                             <CreditCard size={18} />
                          </div>
                          <div>
                             <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-color)' }}>{c.nombre}</p>
                             <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>ID: {c.tarjetaID}</p>
                          </div>
                      </div>
                    </td>
                    <td>
                      <Badge type={isActive ? 'success' : 'secondary'} style={{ fontSize: '0.65rem', fontWeight: 800 }}>
                        {isActive ? 'ACTIVO' : 'INACTIVO'}
                      </Badge>
                    </td>
                    <td>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Award size={14} style={{ color: nivel.color }} />
                          <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{nivel.nombre.toUpperCase()}</span>
                       </div>
                    </td>
                    <td>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Coins size={16} style={{ color: 'var(--primary-color)' }} />
                          <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>{(c.coins ?? 0).toLocaleString()}</span>
                       </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => setAdjustingClient(c)}
                            title="Ajustar Saldo"
                            style={{ borderRadius: '10px', width: '38px', height: '38px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                             <TrendingUp size={16} />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="primary"
                            onClick={() => openEditModal(c)}
                            title="Editar Cliente"
                            style={{ borderRadius: '10px', width: '38px', height: '38px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                             <Edit3 size={16} />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => handleDeleteCliente(c)}
                            title="Eliminar Cliente"
                            style={{ borderRadius: '10px', width: '38px', height: '38px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--danger-color)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                          >
                             <Trash2 size={16} />
                          </Button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </Card>


      {/* Point Adjustment Modal */}
      <AnimatePresence>
        {adjustingClient && (
          <div 
             style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
             onClick={() => setAdjustingClient(null)}
          >
             <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                style={{ width: '100%', maxWidth: '450px', backgroundColor: 'var(--card-background)', padding: '2.5rem', borderRadius: '24px', position: 'relative' }}
                onClick={e => e.stopPropagation()}
             >
                <button 
                  onClick={() => setAdjustingClient(null)} 
                  style={{ position: 'absolute', right: '1.5rem', top: '1.5rem', border: 'none', background: 'none', cursor: 'pointer' }}
                >
                  <X />
                </button>

                <div className="flex-center mb-6" style={{ flexDirection: 'column', gap: '0.5rem' }}>
                   <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Coins size={32} />
                   </div>
                   <h2 className="text-xl font-bold">Ajustar PlenitCoins</h2>
                   <p className="text-sm text-muted">Cliente: {adjustingClient.nombre}</p>
                </div>

                <form onSubmit={handleAdjustPoints}>
                   <div style={{ marginBottom: '1.5rem' }}>
                      <label className="text-xs font-bold text-muted block mb-2">CANTIDAD (Use "-" para restar)</label>
                      <Input 
                        type="number" 
                        placeholder="Ej: 500 o -200" 
                        value={adjustAmount}
                        onChange={e => setAdjustAmount(e.target.value)}
                        required
                        style={{ fontSize: '1.5rem', textAlign: 'center', height: '60px' }}
                      />
                   </div>

                   <div style={{ marginBottom: '2rem' }}>
                      <label className="text-xs font-bold text-muted block mb-2">MOTIVO DEL AJUSTE</label>
                      <textarea 
                        placeholder="Ej: Bono por cumpleaños, Corrección de saldo..."
                        value={adjustReason}
                        onChange={e => setAdjustReason(e.target.value)}
                        required
                        style={{ width: '100%', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--input-background)', color: 'var(--input-text)', minHeight: '80px', fontFamily: 'var(--font-sans)' }}
                      />
                   </div>

                   <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                      <Button type="submit" disabled={loading} style={{ height: '50px', fontSize: '1rem' }}>
                         {loading ? 'Procesando...' : 'CONFIRMAR AJUSTE'}
                      </Button>
                      <Button variant="secondary" onClick={() => setAdjustingClient(null)} disabled={loading}>
                         Cancelar
                      </Button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StaffAdminPanel;

