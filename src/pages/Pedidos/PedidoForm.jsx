import React, { useEffect, useState } from 'react';
import { Card, Button, Input, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { casinosService, NIVELES } from '../../api/casinosService';
import { pedidosService } from '../../api/pedidosService';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Save, ArrowLeft, AlertCircle, Package, CreditCard, 
  Search, Plus, Minus, Trash2, ShoppingCart, Coins,
  CheckCircle2, User as UserIcon, Info
} from 'lucide-react';

const PedidoForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Estado del cliente buscado
  const [tarjetaInput, setTarjetaInput] = useState('');
  const [clienteEncontrado, setClienteEncontrado] = useState(null);
  const [buscandoCliente, setBuscandoCliente] = useState(false);
  const [clienteError, setClienteError] = useState('');

  // Catálogo y carrito
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [searchProduct, setSearchProduct] = useState('');

  // General
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadProductos();
  }, []);

  const loadProductos = async () => {
    try {
      const data = await casinosService.getProductos();
      setProductos(data);
    } catch (err) {
      console.error(err);
    }
  };

  const buscarCliente = async () => {
    if (!tarjetaInput.trim()) return;
    setBuscandoCliente(true);
    setClienteError('');
    setClienteEncontrado(null);

    try {
      const cliente = await casinosService.getClienteByTarjeta(tarjetaInput.trim());
      if (cliente) {
        setClienteEncontrado(cliente);
      } else {
        setClienteError('No se encontró ningún cliente con esa Tarjeta ID.');
      }
    } catch (err) {
      setClienteError('Error al buscar cliente: ' + err.message);
    } finally {
      setBuscandoCliente(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      buscarCliente();
    }
  };

  const addToCart = (producto) => {
    const existing = carrito.find(item => item.productoId === producto.id);
    if (existing) {
      setCarrito(carrito.map(item =>
        item.productoId === producto.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCarrito([...carrito, {
        productoId: producto.id,
        nombre: producto.nombre,
        cantidad: 1,
        precioCoins: producto.precio,
      }]);
    }
  };

  const updateQuantity = (productoId, delta) => {
    setCarrito(prev =>
      prev
        .map(item =>
          item.productoId === productoId
            ? { ...item, cantidad: Math.max(0, item.cantidad + delta) }
            : item
        )
        .filter(item => item.cantidad > 0)
    );
  };

  const removeFromCart = (productoId) => {
    setCarrito(prev => prev.filter(item => item.productoId !== productoId));
  };

  const totalCoins = carrito.reduce((sum, item) => sum + (item.precioCoins * item.cantidad), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!clienteEncontrado) {
      setError('Debes buscar y seleccionar un cliente válido.');
      return;
    }
    if (carrito.length === 0) {
      setError('Debes agregar al menos un producto al pedido.');
      return;
    }
    if (totalCoins > clienteEncontrado.coins) {
      setError(`El cliente no tiene suficientes PlenitCoins. Saldo: ${(clienteEncontrado.coins || 0).toLocaleString()} — Pedido: ${(totalCoins || 0).toLocaleString()}`);
      return;
    }

    setLoading(true);
    try {
      // 1. Descontar coins del cliente
      const updateResult = await casinosService.ajustarPuntos(
        clienteEncontrado.id,
        -totalCoins,
        `Pedido generado por Admin: ${user.displayName || user.name}`
      );

      // Si el admin está actuando sobre sí mismo (caso de prueba), actualizamos su balance
      if (clienteEncontrado.id === user.id) {
        const nuevoSaldo = updateResult.nuevoSaldo !== undefined ? updateResult.nuevoSaldo : 
                          (updateResult.NuevoSaldo !== undefined ? updateResult.NuevoSaldo : 
                          (updateResult.coins !== undefined ? updateResult.coins : 
                          (updateResult.Coins !== undefined ? updateResult.Coins : (user.coins - totalCoins))));
        
        const newSession = { ...user, coins: nuevoSaldo };
        setUser(newSession);
        localStorage.setItem('auth_session', JSON.stringify(newSession));
      }

      // 2. Crear el pedido
      await pedidosService.create({
        clienteId: clienteEncontrado.id,
        clienteNombre: clienteEncontrado.nombre,
        clienteTarjeta: clienteEncontrado.tarjetaID,
        items: carrito,
        creadoPorId: user.id,
        creadoPorNombre: user.displayName || user.name,
        creadoPorRol: user.role,
      });

      setSuccess(true);
      setTimeout(() => navigate('/pedidos'), 2000);
    } catch (err) {
      setError(err.message || 'Error al crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = productos.filter(p =>
    p.nombre.toLowerCase().includes(searchProduct.toLowerCase()) ||
    p.categoria.toLowerCase().includes(searchProduct.toLowerCase())
  );

  if (success) {
    return (
      <div 
        className="flex-center"
        style={{ minHeight: '60vh', flexDirection: 'column', gap: '1.5rem' }}
      >
        <div
          style={{
            width: '80px', height: '80px', borderRadius: '50%',
            backgroundColor: 'rgba(34, 197, 94, 0.15)', color: '#22c55e',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <CheckCircle2 size={40} />
        </div>
        <h2 className="text-2xl font-black">¡Pedido Creado!</h2>
        <p className="text-muted">Redirigiendo a la lista de pedidos...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
        <button 
          onClick={() => navigate('/pedidos')} 
          className="btn-action" 
          style={{ width: '40px', height: '40px', borderRadius: '50%', padding: 0 }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>
            Nuevo Pedido para Cliente
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.875rem' }}>
            Ingrese la Tarjeta ID del cliente y seleccione los productos a canjear
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem' }}>
          
          {/* Columna Principal */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* PASO 1: Buscar Cliente */}
            <Card style={{ borderRadius: '20px', border: clienteEncontrado ? '1px solid #22c55e44' : '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
                <CreditCard size={20} />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>1. Identificar Cliente</h3>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <input
                    type="text"
                    value={tarjetaInput}
                    onChange={(e) => setTarjetaInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ingrese Tarjeta ID (Ej: 100200300)"
                    style={{ paddingRight: '1rem', borderRadius: '12px' }}
                  />
                </div>
                <Button 
                  type="button"
                  onClick={buscarCliente}
                  disabled={buscandoCliente || !tarjetaInput.trim()}
                  style={{ borderRadius: '12px', padding: '0 1.5rem' }}
                >
                  <Search size={18} style={{ marginRight: '0.4rem' }} />
                  {buscandoCliente ? 'Buscando...' : 'Buscar'}
                </Button>
              </div>

              {clienteError && (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ marginTop: '1rem', padding: '0.75rem 1rem', borderRadius: '10px', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}
                >
                  <AlertCircle size={16} />
                  {clienteError}
                </motion.div>
              )}

              {clienteEncontrado && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  style={{ 
                    marginTop: '1rem', padding: '1.25rem', borderRadius: '14px',
                    backgroundColor: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.2)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ 
                        width: '48px', height: '48px', borderRadius: '14px',
                        backgroundColor: '#22c55e', color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <UserIcon size={24} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontWeight: 800, fontSize: '1.1rem' }}>{clienteEncontrado.nombre}</p>
                        <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                          ID: {clienteEncontrado.tarjetaID}
                        </p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p className="text-xs text-muted" style={{ margin: 0 }}>SALDO DISPONIBLE</p>
                      <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Coins size={18} style={{ color: 'var(--primary-color)' }} />
                        <span style={{ fontWeight: 900, fontSize: '1.25rem' }}>{(clienteEncontrado.coins || 0).toLocaleString()}</span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </Card>

            {/* PASO 2: Seleccionar Productos */}
            <Card style={{ borderRadius: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', color: '#3b82f6' }}>
                <ShoppingCart size={20} />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>2. Seleccionar Productos</h3>
              </div>

              <div style={{ position: 'relative', marginBottom: '1rem' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Filtrar productos..."
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  style={{ paddingLeft: '2.25rem', borderRadius: '10px', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '320px', overflowY: 'auto' }}>
                {filteredProducts.map((producto) => {
                  const inCart = carrito.find(item => item.productoId === producto.id);
                  return (
                    <div 
                      key={producto.id}
                      style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '0.75rem 1rem', borderRadius: '12px',
                        border: inCart ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                        backgroundColor: inCart ? 'var(--primary-light)' : 'transparent',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                        <img 
                          src={producto.imagen} 
                          alt={producto.nombre} 
                          style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
                        />
                        <div>
                          <p style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem' }}>{producto.nombre}</p>
                          <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {producto.categoria} · 🪙 {(producto.precio || 0).toLocaleString()} c/u
                          </p>
                        </div>
                      </div>
                      
                      {inCart ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => updateQuantity(producto.id, -1)}
                            style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--card-background)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-color)' }}
                          >
                            <Minus size={14} />
                          </button>
                          <span style={{ fontWeight: 800, minWidth: '24px', textAlign: 'center' }}>{inCart.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(producto.id, 1)}
                            style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid var(--primary-color)', background: 'var(--primary-color)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(producto.id)}
                            style={{ width: '28px', height: '28px', borderRadius: '8px', border: '1px solid #ef4444', background: 'transparent', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: '0.25rem' }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => addToCart(producto)}
                          style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                        >
                          <Plus size={14} style={{ marginRight: '0.25rem' }} />
                          Agregar
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Error */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ 
                  backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', 
                  padding: '1rem', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)',
                  display: 'flex', gap: '0.75rem', alignItems: 'center'
                }}
              >
                <AlertCircle size={20} />
                <p style={{ margin: 0, fontWeight: 500, fontSize: '0.875rem' }}>{error}</p>
              </motion.div>
            )}
          </div>

          {/* Columna Derecha — Resumen */}
          <div style={{ position: 'sticky', top: '2rem', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            <Card style={{ borderRadius: '20px', border: '1px solid var(--primary-color)', boxShadow: '0 10px 30px -10px rgba(239, 68, 68, 0.15)' }}>
              <p style={{ margin: '0 0 1.5rem', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                Resumen del Pedido
              </p>

              {carrito.length === 0 ? (
                <div className="flex-center" style={{ flexDirection: 'column', padding: '2rem 0', gap: '0.75rem' }}>
                  <ShoppingCart size={32} style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
                  <p className="text-sm text-muted">Carrito vacío</p>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    {carrito.map((item) => (
                      <div key={item.productoId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                        <span>
                          <span style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{item.cantidad}x</span>
                          {' '}{item.nombre}
                        </span>
                          <span className="font-bold" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Coins size={12} />
                            {((item.precioCoins || 0) * (item.cantidad || 0)).toLocaleString()}
                          </span>
                      </div>
                    ))}
                  </div>

                  <div style={{ paddingTop: '1rem', borderTop: '1px dashed var(--border-color)' }}>
                    <div className="flex-between">
                      <span style={{ fontWeight: 800 }}>Total PlenitCoins</span>
                      <span style={{ color: 'var(--primary-color)', fontSize: '1.5rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Coins size={24} />
                        {(totalCoins || 0).toLocaleString()}
                      </span>
                    </div>
                    
                    {clienteEncontrado && (
                      <div style={{ marginTop: '0.75rem' }}>
                        {totalCoins <= clienteEncontrado.coins ? (
                          <div style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', backgroundColor: 'rgba(34,197,94,0.1)', color: '#22c55e', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <CheckCircle2 size={14} />
                            Saldo suficiente ({((clienteEncontrado.coins || 0) - (totalCoins || 0)).toLocaleString()} restantes)
                          </div>
                        ) : (
                          <div style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <AlertCircle size={14} />
                            Saldo insuficiente (Faltan {((totalCoins || 0) - (clienteEncontrado.coins || 0)).toLocaleString()})
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </Card>

            {/* Botón de Acción */}
            <Button 
              type="submit" 
              disabled={loading || carrito.length === 0 || !clienteEncontrado}
              style={{ height: '54px', borderRadius: '15px', fontSize: '1rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                <Save size={20} />
                {loading ? 'Procesando...' : 'Confirmar Pedido'}
              </div>
            </Button>

            <Button 
              type="button" 
              variant="secondary" 
              onClick={() => navigate('/pedidos')}
              style={{ borderRadius: '15px' }}
            >
              Cancelar
            </Button>

            {/* Info */}
            <div style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '14px', display: 'flex', gap: '0.75rem' }}>
              <Info size={16} style={{ marginTop: '0.1rem', color: 'var(--text-muted)', flexShrink: 0 }} />
              <p className="text-xs text-muted" style={{ margin: 0, lineHeight: 1.5 }}>
                Al confirmar, los PlenitCoins se descontarán del saldo del cliente y el pedido quedará en estado <strong>Pendiente</strong> para ser gestionado por un trabajador.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PedidoForm;
