import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  X, Save, Mail, Loader2, User, 
  ArrowLeft, Shield, ShieldCheck, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { casinosService } from '../../api/casinosService';

const PersonalForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    nombre: '',
    usuario: '',
    password: '',
    role: 'Staff',
    activo: true
  });

  useEffect(() => {
    if (id) {
      loadUserData();
    }
  }, [id]);

  const loadUserData = async () => {
    setInitialLoading(true);
    try {
      const all = await casinosService.getPersonal();
      const userToEdit = all.find(u => u.id.toString() === id);
      
      if (userToEdit) {
        setFormData({
          nombre: userToEdit.nombre,
          usuario: userToEdit.usuario || userToEdit.name || userToEdit.Email || '', // Fallback por si el API aún manda Email
          password: '', // Password field empty unless changing
          role: userToEdit.role,
          activo: userToEdit.activo !== false
        });
      } else {
        setError('No se pudo encontrar el miembro del personal solicitado.');
      }
    } catch (err) {
      setError('Error al cargar la información del personal.');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await casinosService.updatePersonal(id, formData);
      } else {
        await casinosService.createPersonal(formData);
      }
      navigate('/personal');
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex-center py-20" style={{ flexDirection: 'column', gap: '1rem' }}>
        <Loader2 size={40} className="spin text-primary" />
        <p className="text-muted font-bold">Cargando personal...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/personal')}
          style={{ 
            width: '40px', height: '40px', borderRadius: '12px', 
            border: '1px solid var(--border-color)', background: 'var(--card-background)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold">{id ? 'Editar Miembro del Personal' : 'Nuevo Miembro del Personal'}</h1>
          <p className="text-muted">Gestión de accesos y roles administrativos</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          
          <Card style={{ gridColumn: 'span 2', padding: '2rem' }}>
            <h3 className="text-sm font-bold text-muted mb-6" style={{ letterSpacing: '0.05em' }}>DATOS DE USUARIO</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <Input 
                  label="Nombre Completo" 
                  placeholder="Ej: Juan Pérez" 
                  value={formData.nombre}
                  onChange={e => setFormData({...formData, nombre: e.target.value})}
                  required
                  icon={<User size={16} />}
                />
              </div>
              
              <div style={{ gridColumn: 'span 2' }}>
                <Input 
                   label="Usuario / Login ID" 
                   placeholder="Ej: admin_sucursal" 
                   value={formData.usuario}
                   onChange={e => setFormData({...formData, usuario: e.target.value})}
                   required
                   icon={<User size={16} />}
                />
              </div>
            </div>
          </Card>

          <Card style={{ padding: '2rem' }}>
            <h3 className="text-sm font-bold text-muted mb-6" style={{ letterSpacing: '0.05em' }}>SEGURIDAD</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <Input 
                label={id ? "Nueva Contraseña (Opcional)" : "Contraseña"} 
                type="password"
                placeholder="Mínimo 4 caracteres" 
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                required={!id}
                icon={<Lock size={16} />}
              />
              
              <div>
                <label className="text-xs font-bold text-muted block mb-2">ROL EN EL SISTEMA</label>
                <select 
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value})}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    borderRadius: '10px', 
                    border: '1px solid var(--border-color)', 
                    backgroundColor: 'var(--input-background)', 
                    color: 'var(--input-text)',
                    height: '45px'
                  }}
                >
                  <option value="Staff">Staff (Operador)</option>
                  <option value="Admin">Administrador (Control Total)</option>
                </select>
              </div>
            </div>
          </Card>

          <Card style={{ padding: '2rem' }}>
            <h3 className="text-sm font-bold text-muted mb-6" style={{ letterSpacing: '0.05em' }}>ESTADO DE LA CUENTA</h3>
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', gap: '1rem' }}>
               <div 
                  onClick={() => setFormData({...formData, activo: !formData.activo})}
                  style={{ 
                    padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)', 
                    backgroundColor: 'var(--background-color)', display: 'flex', alignItems: 'center', 
                    cursor: 'pointer', gap: '0.75rem',
                    transition: 'all 0.2s ease',
                    borderLeft: `4px solid ${formData.activo ? 'var(--green-500)' : 'var(--danger-color)'}`
                  }}
                >
                  <div style={{ 
                    width: '12px', height: '12px', borderRadius: '50%', 
                    backgroundColor: formData.activo ? 'var(--green-500)' : 'var(--danger-color)' 
                  }}></div>
                  <div style={{ flex: 1 }}>
                     <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>
                       {formData.activo ? 'Cuenta Activa' : 'Cuenta Suspendida'}
                     </p>
                     <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                       {formData.activo ? 'El usuario puede acceder al sistema' : 'El acceso está bloqueado'}
                     </p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                   {formData.role === 'Admin' ? <ShieldCheck size={14} /> : <Shield size={14} />}
                   <span>Nivel de acceso: {formData.role}</span>
                </div>
            </div>
          </Card>

          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <Button 
              type="submit" 
              disabled={loading} 
              style={{ flex: 1, height: '55px', borderRadius: '14px', fontSize: '1.1rem', fontWeight: 800 }}
            >
              {loading ? <Loader2 className="spin" /> : (id ? 'GUARDAR CAMBIOS' : 'CREAR USUARIO')}
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => navigate('/personal')} 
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
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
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

export default PersonalForm;
