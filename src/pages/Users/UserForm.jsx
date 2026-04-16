import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  X, Save, Mail, Hash, Loader2, CheckCircle2, User, Coins, 
  ArrowLeft, CreditCard, UserPlus, Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { casinosService, NIVELES } from '../../api/casinosService';

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    tarjetaID: '',
    nombre: '',
    email: '',
    password: '',
    coins: 0,
    activo: true
  });

  useEffect(() => {
    if (id) {
      loadUser();
    }
  }, [id]);

  const loadUser = async () => {
    setInitialLoading(true);
    try {
      const data = await casinosService.getClienteById(id);
      if (data) {
        setFormData({
          tarjetaID: data.tarjetaID,
          nombre: data.nombre,
          email: data.email || '',
          password: '', // Password field stays empty unless changing
          coins: data.coins,
          nivelId: data.nivelId,
          activo: data.activo !== false
        });
      }
    } catch (err) {
      setError('No se pudo cargar la información del cliente.');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await casinosService.updateCliente(id, formData);
      } else {
        await casinosService.createCliente(formData);
      }
      navigate('/usuarios');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex-center py-20" style={{ flexDirection: 'column', gap: '1rem' }}>
        <Loader2 size={40} className="spin text-primary" />
        <p className="text-muted font-bold">Cargando información del cliente...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/usuarios')}
          style={{ 
            width: '40px', height: '40px', borderRadius: '12px', 
            border: '1px solid var(--border-color)', background: 'var(--card-background)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold">{id ? 'Editar Perfil de Cliente' : 'Registro de Nuevo Cliente'}</h1>
          <p className="text-muted">Gestión de tarjeta de fidelidad y datos de acceso</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <Card style={{ gridColumn: 'span 2', padding: '2rem' }}>
            <h3 className="text-sm font-bold text-muted mb-6" style={{ letterSpacing: '0.05em' }}>INFORMACIÓN PERSONAL</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <Input 
                  label="Nombre Completo" 
                  placeholder="Ej: Roberto Torres" 
                  value={formData.nombre}
                  onChange={e => setFormData({...formData, nombre: e.target.value})}
                  required
                  icon={<User size={16} />}
                />
              </div>
              
              <Input 
                label="Tarjeta ID (Código Único)" 
                placeholder="Ej: 100200300" 
                value={formData.tarjetaID}
                onChange={e => setFormData({...formData, tarjetaID: e.target.value})}
                disabled={!!id}
                required
                icon={<Hash size={16} />}
              />

              <Input 
                label="Correo Electrónico" 
                type="email"
                placeholder="cliente@ejemplo.com" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                icon={<Mail size={16} />}
              />
            </div>
          </Card>

          <Card style={{ padding: '2rem' }}>
            <h3 className="text-sm font-bold text-muted mb-6" style={{ letterSpacing: '0.05em' }}>SEGURIDAD Y ESTADO</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <Input 
                label={id ? "Nueva Contraseña (Opcional)" : "Contraseña de Acceso"} 
                type="password"
                placeholder="Min. 4 caracteres" 
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                required={!id}
                icon={<Shield size={16} />}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label className="text-xs font-bold text-muted" style={{ letterSpacing: '0.05em' }}>ESTADO DE CUENTA</label>
                <div 
                  onClick={() => setFormData({...formData, activo: !formData.activo})}
                  style={{ 
                    height: '50px', borderRadius: '12px', border: '1px solid var(--border-color)', 
                    backgroundColor: 'var(--input-background)', display: 'flex', alignItems: 'center', 
                    padding: '0 1rem', cursor: 'pointer', gap: '0.75rem',
                    transition: 'all 0.2s ease',
                    borderLeft: `4px solid ${formData.activo ? 'var(--green-500)' : 'var(--danger-color)'}`
                  }}
                >
                  <div style={{ 
                    width: '12px', height: '12px', borderRadius: '50%', 
                    backgroundColor: formData.activo ? 'var(--green-500)' : 'var(--danger-color)' 
                  }}></div>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    {formData.activo ? 'Cuenta Habilitada' : 'Cuenta Suspendida'}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {id ? (
            <Card style={{ padding: '2rem' }}>
              <h3 className="text-sm font-bold text-muted mb-6" style={{ letterSpacing: '0.05em' }}>RESUMEN DE SALDO</h3>
              <div style={{ 
                padding: '1.5rem', borderRadius: '16px', 
                backgroundColor: 'var(--primary-light)', border: '1px solid var(--primary-color)',
                height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center'
              }}>
                <div className="flex-between">
                  <div>
                    <p className="text-xs font-bold text-primary mb-1">SALDO EN COINS</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Coins size={24} className="text-primary" />
                      <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary-color)' }}>
                        {(formData.coins || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p className="text-xs font-bold text-muted mb-1">NIVEL ACTUAL</p>
                    <Badge type="info" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
                      {formData.id && casinosService.getNivelById && casinosService.getNivelById(formData.nivelId)?.nombre.toUpperCase()}
                      {/* Fallback si no hay helper */}
                      {NIVELES.find(n => n.id === formData.nivelId)?.nombre.toUpperCase() || 'BRONCE'}
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
             <Card style={{ padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--background-color)', borderStyle: 'dashed' }}>
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                   <UserPlus size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                   <p className="text-sm">El saldo inicial será 0 Coins.</p>
                </div>
             </Card>
          )}

          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <Button 
              type="submit" 
              disabled={loading} 
              style={{ flex: 1, height: '55px', borderRadius: '14px', fontSize: '1.1rem', fontWeight: 800 }}
            >
              {loading ? (
                <div className="flex-center gap-2"><Loader2 className="spin" /> Procesando...</div>
              ) : (
                <div className="flex-center gap-2"><Save size={20} /> {id ? 'GUARDAR CAMBIOS' : 'REGISTRAR CLIENTE'}</div>
              )}
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => navigate('/usuarios')} 
              style={{ padding: '0 2rem', borderRadius: '14px' }}
            >
              Cancelar
            </Button>
          </div>
        </div>
      </form>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            style={{ 
              position: 'fixed', bottom: '2rem', right: '2rem',
              backgroundColor: 'var(--danger-color)', color: '#fff',
              padding: '1rem 1.5rem', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              display: 'flex', alignItems: 'center', gap: '0.75rem', zIndex: 1000
            }}
          >
            <X size={20} onClick={() => setError(null)} style={{ cursor: 'pointer' }} />
            <span style={{ fontWeight: 600 }}>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserForm;
