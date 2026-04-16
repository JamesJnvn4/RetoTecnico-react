import React, { useEffect, useState } from 'react';
import { Card, Button, Badge } from '../../components/ui';
import { casinosService, NIVELES } from '../../api/casinosService';
import { pedidosService } from '../../api/pedidosService';
import { useConfirm } from '../../components/ConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { Search, ShoppingBag, ShoppingCart, Lock, Info, CheckCircle2, Package, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Catalogo = () => {
  const [productos, setProductos] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [successRedeem, setSuccessRedeem] = useState(null);
  const [targetTarjeta, setTargetTarjeta] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchingClient, setSearchingClient] = useState(false);
  const [searchError, setSearchError] = useState('');
  
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const isClient = user?.role === 'Client';
  const isAdmin = user?.role === 'Admin';
  const clientLevel = NIVELES.find(n => n.id === user?.nivelId) || NIVELES[0];

  useEffect(() => {
    loadCatalog();
  }, []);

  // Debounce para búsqueda server-side
  useEffect(() => {
    const timeout = setTimeout(() => loadCatalog(), 400);
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const data = await casinosService.getProductos({ busqueda: searchTerm });
      setProductos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchClient = async () => {
    if (!targetTarjeta.trim()) return;
    setSearchingClient(true);
    setSearchError('');
    try {
      const data = await casinosService.getClienteByTarjeta(targetTarjeta);
      if (data) {
        setSelectedClient(data);
      } else {
        setSearchError('Cliente no encontrado');
        setSelectedClient(null);
      }
    } catch (err) {
      setSearchError('Error al buscar cliente');
      setSelectedClient(null);
    } finally {
      setSearchingClient(false);
    }
  };

  const handleRedeem = async (product) => {
    // Definir quién es el beneficiario
    const beneficiaryId = isAdmin ? selectedClient?.id : user.id;
    const beneficiaryName = isAdmin ? selectedClient?.nombre : 'tu cuenta';
    
    if (isAdmin && !selectedClient) {
      alert('Debes buscar y seleccionar un cliente primero');
      return;
    }

    const accepted = await confirm({
      title: 'Confirmar Canje',
      message: `¿Deseas canjear "${product.nombre}" para ${beneficiaryName} por ${(product.precio || 0).toLocaleString()} PlenitCoins?`,
      confirmText: 'Confirmar Canje',
    });

    if (accepted) {
      setRedeeming(true);
      try {
        // 1. Realizar el canje (descontar coins y crear pedido)
        await casinosService.realizarCanje(beneficiaryId, product.id);
        
        // 2. Actualizar balance visual — volvemos a consultar al backend
        if (isAdmin) {
          await handleSearchClient();
        } else {
          const clienteActualizado = await casinosService.getClienteByTarjeta(user.name);
          if (clienteActualizado) {
            const newSession = { 
              ...user, 
              coins: clienteActualizado.coins, 
              nivelId: clienteActualizado.nivelId 
            };
            setUser(newSession);
            localStorage.setItem('auth_session', JSON.stringify(newSession));
          }
        }
        
        setSuccessRedeem(product.nombre);
        setTimeout(() => setSuccessRedeem(null), 4000);
      } catch (err) {
        alert(err.message);
      } finally {
        setRedeeming(false);
      }
    }
  };

  // Los productos ya vienen filtrados del servidor
  const filteredProducts = productos;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-2xl font-bold">Catálogo de Recompensas</h1>
          <p className="text-muted">Canjea tus PlenitCoins por premios exclusivos</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Button 
            variant="secondary" 
            onClick={() => navigate('/pedidos')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px' }}
          >
            <Package size={18} />
            Ver Mis Pedidos
          </Button>
        </div>
      </div>

      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: isAdmin ? '350px' : '100%' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Buscar premios o categorías..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem', borderRadius: '12px', height: '42px', fontSize: '0.85rem' }}
          />
        </div>

        {isAdmin && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: 'var(--card-background)', padding: '0.5rem 0.75rem', borderRadius: '14px', border: '1px solid var(--border-color)', flex: '1 1 400px' }}>
            <div style={{ position: 'relative', flex: '0 1 200px' }}>
              <input
                type="text"
                placeholder="Tarjeta del Cliente..."
                value={targetTarjeta}
                onChange={(e) => setTargetTarjeta(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearchClient()}
                style={{ height: '42px', fontSize: '0.85rem', borderRadius: '10px' }}
              />
            </div>
            <Button 
              size="sm" 
              onClick={handleSearchClient} 
              disabled={searchingClient}
              style={{ height: '42px', padding: '0 1rem', flexShrink: 0 }}
            >
              {searchingClient ? '...' : 'Buscar'}
            </Button>
            
            {selectedClient && (
              <div style={{ marginLeft: '0.25rem', paddingLeft: '0.5rem', borderLeft: '1px solid var(--border-color)' }}>
                <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800 }}>{selectedClient.nombre}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Coins size={12} style={{ color: 'var(--primary-color)' }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{(selectedClient.coins || 0).toLocaleString()}</span>
                  <Badge style={{ fontSize: '0.6rem', padding: '1px 5px' }}>
                    {NIVELES.find(n => n.id === selectedClient.nivelId)?.nombre || 'Bronce'}
                  </Badge>
                </div>
              </div>
            )}
            
            {searchError && (
              <span style={{ fontSize: '0.75rem', color: 'var(--danger-color)', fontWeight: 600 }}>{searchError}</span>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {successRedeem && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{ backgroundColor: 'var(--green-500)', color: '#fff', padding: '1rem 1.5rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
          >
            <CheckCircle2 />
            <div>
              <span className="font-bold block">¡Canje exitoso!</span>
              <span className="text-sm" style={{ opacity: 0.9 }}>"{successRedeem}" fue agregado como pedido pendiente. Revísalo en tus pedidos.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex-center py-10 text-muted">Cargando catálogo...</div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const userNivel = isClient ? (user?.nivelId || 1) : 4; // Admin puede ver todo
            const isLocked = product.nivelMinimo > userNivel;
            const targetLevel = NIVELES.find(n => n.id === product.nivelMinimo);
            const canAfford = isClient ? (user.coins >= product.precio) : (selectedClient ? selectedClient.coins >= product.precio : true);

            return (
              <motion.div 
                key={product.id} 
                whileHover={!isLocked ? { y: -5 } : {}}
                style={{ opacity: isLocked ? 0.7 : 1 }}
              >
                <Card style={{ padding: 0, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
                   <div style={{ position: 'relative', height: '180px' }}>
                      <img src={product.imagen} alt={product.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                         <Badge type="info">{product.categoria}</Badge>
                      </div>
                      {isLocked && (
                        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(2px)' }}>
                           <div style={{ backgroundColor: 'var(--card-background)', padding: '0.5rem 1rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Lock size={14} className="text-danger" />
                              <span className="text-xs font-bold">NIVEL {targetLevel.nombre.toUpperCase()} REQUERIDO</span>
                           </div>
                        </div>
                      )}
                   </div>
                   <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <h3 className="text-lg font-bold mb-1">{product.nombre}</h3>
                      <p className="text-sm text-muted mb-4 line-clamp-2">{product.descripcion}</p>
                      
                      <div className="mt-auto pt-4 border-theme flex-between">
                         <div>
                            <span className="text-xs text-muted block">PRECIO</span>
                            <span className="text-lg font-black" style={{ color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <Coins size={18} />
                              {(product.precio || 0).toLocaleString()}
                            </span>
                         </div>
                         {(isClient || (isAdmin && selectedClient)) && (
                            <Button 
                              disabled={isLocked || (isClient && !canAfford) || (isAdmin && selectedClient && selectedClient.coins < product.precio) || redeeming}
                              variant={(isClient && !canAfford) || (isAdmin && selectedClient && selectedClient.coins < product.precio) ? 'secondary' : 'primary'}
                              onClick={() => handleRedeem(product)}
                              style={{ borderRadius: '10px' }}
                            >
                              {isLocked ? <Lock size={16} /> : 
                               ((isClient && !canAfford) || (isAdmin && selectedClient && selectedClient.coins < product.precio) 
                                ? 'Faltan Coins' : 'Canjear')}
                            </Button>
                          )}
                          {isAdmin && !selectedClient && (
                            <Badge type="warning" style={{ fontSize: '0.7rem' }}>Busca un cliente</Badge>
                          )}
                      </div>
                   </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default Catalogo;
