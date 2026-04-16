import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Input } from '../../components/ui';
import { useConfirm } from '../../components/ConfirmModal';
import { casinosService, NIVELES, CATEGORIAS } from '../../api/casinosService';
import { 
  Search, Plus, Edit3, Trash2, Package, Coins, X, 
  Save, Image, AlertCircle, CheckCircle2, Archive, Eye, EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const emptyForm = {
  nombre: '',
  descripcion: '',
  precio: '',
  categoria: 'Comida',
  imagen: '',
  stock: '',
  nivelMinimo: 1,
};

const ProductosAdmin = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const confirm = useConfirm();

  useEffect(() => {
    loadProductos();
  }, [filtroCategoria]);

  // Debounce para búsqueda
  useEffect(() => {
    const timeout = setTimeout(() => loadProductos(), 400);
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  const loadProductos = async () => {
    setLoading(true);
    try {
      const data = await casinosService.getAllProductos({
        categoria: filtroCategoria,
        busqueda: searchTerm
      });
      setProductos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // --- Modal handlers ---
  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (producto) => {
    setEditingProduct(producto);
    setFormData({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio.toString(),
      categoria: producto.categoria,
      imagen: producto.imagen,
      stock: producto.stock.toString(),
      nivelMinimo: producto.nivelMinimo,
    });
    setFormError('');
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newState = { ...prev, [name]: value };
      
      // Cálculo automático de nivel si cambia el precio
      if (name === 'precio') {
        const p = parseInt(value) || 0;
        let autoNivel = 1;
        if (p >= 50000) autoNivel = 4;
        else if (p >= 15000) autoNivel = 3;
        else if (p >= 5000) autoNivel = 2;
        newState.nivelMinimo = autoNivel;
      }
      
      return newState;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.nombre.trim()) {
      setFormError('El nombre del producto es obligatorio');
      return;
    }
    if (!formData.precio || parseInt(formData.precio) <= 0) {
      setFormError('El precio debe ser mayor a 0 PlenitCoins');
      return;
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      setFormError('El stock no puede ser negativo');
      return;
    }

    const payload = {
      ...formData,
      precio: parseInt(formData.precio),
      stock: parseInt(formData.stock),
      nivelMinimo: parseInt(formData.nivelMinimo)
    };

    setSaving(true);
    try {
      if (editingProduct) {
        await casinosService.updateProducto(editingProduct.id, payload);
        showSuccess(`"${formData.nombre}" actualizado correctamente`);
      } else {
        await casinosService.createProducto(payload);
        showSuccess(`"${formData.nombre}" creado correctamente`);
      }
      setShowModal(false);
      await loadProductos();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (producto) => {
    const accepted = await confirm({
      title: '🔄 Cambiar Estado',
      message: `¿Estás seguro de cambiar el estado de "${producto.nombre}"? El producto será desactivado del catálogo público.`,
      confirmText: 'Sí, cambiar',
      type: 'warning',
    });

    if (accepted) {
      try {
        await casinosService.deleteProducto(producto.id);
        showSuccess(`Estado de "${producto.nombre}" actualizado (Desactivado)`);
        await loadProductos();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleToggleActive = async (producto) => {
    try {
      // Enviamos el objeto completo para cumplir con el DTO SaveProductoRequest
      await casinosService.updateProducto(producto.id, { 
        ...producto, 
        activo: !producto.activo 
      });
      showSuccess(`"${producto.nombre}" ${!producto.activo ? 'activado' : 'desactivado'}`);
      await loadProductos();
    } catch (err) {
      alert(err.message);
    }
  };

  // Los productos ya vienen filtrados del servidor
  const filteredProducts = productos;

  const stats = {
    total: productos.length,
    activos: productos.filter(p => p.activo).length,
    inactivos: productos.filter(p => !p.activo).length,
    stockBajo: productos.filter(p => p.activo && p.stock <= 5).length,
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-2xl font-bold">Gestión de Catálogo</h1>
          <p className="text-muted">Administra los productos disponibles para canje</p>
        </div>
        <Button 
          onClick={openCreateModal}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '12px', padding: '0.75rem 1.5rem' }}
        >
          <Plus size={18} />
          Nuevo Producto
        </Button>
      </div>

      {/* Success Message */}
      {successMsg && (
        <div
          className="fade-in"
          style={{ backgroundColor: 'var(--green-500)', color: '#fff', padding: '1rem 1.5rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
        >
          <CheckCircle2 size={20} />
          <span className="font-bold">{successMsg}</span>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Total Productos', value: stats.total, color: 'var(--primary-color)', icon: <Package size={20} /> },
          { label: 'Activos', value: stats.activos, color: '#22c55e', icon: <Eye size={20} /> },
          { label: 'Inactivos', value: stats.inactivos, color: '#94a3b8', icon: <EyeOff size={20} /> },
          { label: 'Stock Bajo (≤5)', value: stats.stockBajo, color: '#f59e0b', icon: <AlertCircle size={20} /> },
        ].map((stat) => (
          <div key={stat.label}>
            <Card style={{ borderLeft: `4px solid ${stat.color}` }}>
              <div className="flex-between">
                <div>
                  <p className="text-xs text-muted font-bold" style={{ margin: 0, letterSpacing: '0.03em' }}>{stat.label.toUpperCase()}</p>
                  <p className="text-2xl font-black" style={{ margin: '0.25rem 0 0', color: stat.color }}>{stat.value}</p>
                </div>
                <div style={{ color: stat.color, opacity: 0.5 }}>{stat.icon}</div>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <Card style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Buscar por nombre o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem', borderRadius: '0.75rem' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['Todas', ...CATEGORIAS].map((cat) => (
              <button
                key={cat}
                onClick={() => setFiltroCategoria(cat)}
                style={{
                  padding: '0.4rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 600,
                  border: `1px solid ${filtroCategoria === cat ? 'var(--primary-color)' : 'var(--border-color)'}`,
                  backgroundColor: filtroCategoria === cat ? 'var(--primary-light)' : 'transparent',
                  color: filtroCategoria === cat ? 'var(--primary-color)' : 'var(--text-muted)',
                  cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.2s ease',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Tabla de Productos */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="flex-center py-10 text-muted">Cargando productos...</div>
        ) : (
          <table style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio (Coins)</th>
                <th>Stock</th>
                <th>Nivel Mín.</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((producto) => {
                const nivel = NIVELES.find(n => n.id === producto.nivelMinimo) || NIVELES[0];
                return (
                  <tr key={producto.id} style={{ opacity: producto.activo ? 1 : 0.55 }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={producto.imagen}
                          alt={producto.nombre}
                          style={{ width: '44px', height: '44px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>{producto.nombre}</p>
                          <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {producto.descripcion}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge type="info">{producto.categoria}</Badge>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Coins size={14} style={{ color: 'var(--primary-color)' }} />
                        <span style={{ fontWeight: 800 }}>{(producto.precio || 0).toLocaleString()}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ 
                        fontWeight: 700, fontSize: '0.9rem',
                        color: producto.stock <= 5 ? '#f59e0b' : producto.stock <= 0 ? '#ef4444' : 'inherit'
                      }}>
                        {producto.stock}
                      </span>
                      {producto.stock <= 5 && producto.stock > 0 && (
                        <span className="text-xs" style={{ color: '#f59e0b', marginLeft: '0.3rem' }}>⚠</span>
                      )}
                    </td>
                    <td>
                      <Badge style={{ backgroundColor: nivel.color + '22', color: nivel.color, border: `1px solid ${nivel.color}44` }}>
                        {nivel.nombre}
                      </Badge>
                    </td>
                    <td>
                      <span 
                        onClick={() => handleToggleActive(producto)}
                        style={{ 
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer',
                          padding: '0.3rem 0.65rem', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700,
                          backgroundColor: producto.activo ? 'rgba(34,197,94,0.12)' : 'rgba(148,163,184,0.15)',
                          color: producto.activo ? '#22c55e' : '#94a3b8',
                          border: `1px solid ${producto.activo ? '#22c55e33' : '#94a3b833'}`,
                          transition: 'all 0.2s ease',
                        }}
                        title={producto.activo ? 'Click para desactivar' : 'Click para activar'}
                      >
                        {producto.activo ? <Eye size={12} /> : <EyeOff size={12} />}
                        {producto.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => openEditModal(producto)}
                          style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            border: '1px solid var(--border-color)', backgroundColor: 'transparent',
                            color: 'var(--primary-color)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                          title="Editar producto"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(producto)}
                          style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            border: '1px solid rgba(148,163,184,0.3)', backgroundColor: 'transparent',
                            color: '#94a3b8', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                          title="Desactivar/Eliminar producto"
                        >
                          <Archive size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      {/* Modal Crear/Editar */}
      <AnimatePresence>
        {showModal && (
          <div
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{ width: '100%', maxWidth: '550px', backgroundColor: 'var(--card-background)', padding: '2.5rem', borderRadius: '24px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setShowModal(false)}
                style={{ position: 'absolute', right: '1.5rem', top: '1.5rem', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>

              <div className="flex-center mb-6" style={{ flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Package size={28} />
                </div>
                <h2 className="text-xl font-bold">
                  {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <Input
                    label="Nombre del Producto"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    placeholder="Ej: Cena Gourmet VIP"
                    required
                  />

                  <div>
                    <label className="text-xs font-bold text-muted block mb-2" style={{ letterSpacing: '0.03em' }}>DESCRIPCIÓN</label>
                    <textarea
                      name="descripcion"
                      value={formData.descripcion}
                      onChange={handleChange}
                      placeholder="Descripción breve del producto..."
                      style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--input-background)', color: 'var(--input-text)', minHeight: '80px', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="text-xs font-bold text-muted block mb-2">PRECIO (PLENITCOINS)</label>
                      <div style={{ position: 'relative' }}>
                        <Coins size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary-color)' }} />
                        <input
                          type="number"
                          name="precio"
                          value={formData.precio}
                          onChange={handleChange}
                          placeholder="1500"
                          min="1"
                          required
                          style={{ paddingLeft: '2.25rem' }}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-muted block mb-2">STOCK DISPONIBLE</label>
                      <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleChange}
                        placeholder="50"
                        min="0"
                        required
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="text-xs font-bold text-muted block mb-2">CATEGORÍA</label>
                      <select
                        name="categoria"
                        value={formData.categoria}
                        onChange={handleChange}
                        style={{ height: '44px', borderRadius: '12px', fontWeight: 600, border: '1px solid var(--border-color)', paddingLeft: '0.75rem', width: '100%' }}
                      >
                        {CATEGORIAS.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-muted block mb-2">NIVEL MÍNIMO</label>
                      <select
                        name="nivelMinimo"
                        value={formData.nivelMinimo}
                        onChange={handleChange}
                        style={{ height: '44px', borderRadius: '12px', fontWeight: 600, border: '1px solid var(--border-color)', paddingLeft: '0.75rem', width: '100%' }}
                      >
                        {NIVELES.map(n => (
                          <option key={n.id} value={n.id}>{n.nombre} (≥{(n.requisito || 0).toLocaleString()} pts)</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-muted block mb-2">
                      <Image size={12} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                      URL DE IMAGEN (opcional)
                    </label>
                    <input
                      type="url"
                      name="imagen"
                      value={formData.imagen}
                      onChange={handleChange}
                      placeholder="https://images.unsplash.com/..."
                    />
                    {formData.imagen && (
                      <div style={{ marginTop: '0.75rem', borderRadius: '10px', overflow: 'hidden', height: '120px' }}>
                        <img src={formData.imagen} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none'; }} />
                      </div>
                    )}
                  </div>

                  {formError && (
                    <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                      <AlertCircle size={16} />
                      {formError}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                    <Button type="submit" disabled={saving} style={{ flex: 1, height: '50px', fontSize: '1rem' }}>
                      <Save size={18} style={{ marginRight: '0.5rem' }} />
                      {saving ? 'Guardando...' : (editingProduct ? 'Actualizar' : 'Crear Producto')}
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => setShowModal(false)} disabled={saving}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductosAdmin;
