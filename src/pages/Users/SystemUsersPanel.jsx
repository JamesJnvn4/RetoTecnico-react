import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../components/ConfirmModal';
import { UserPlus, Search, Shield, ShieldCheck, Mail, Edit3, Loader2, UserCheck, UserX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { casinosService } from '../../api/casinosService';

const SystemUsersPanel = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const confirm = useConfirm();
  const [personnel, setPersonnel] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const fetchPersonnel = async () => {
    try {
      setLoading(true);
      const data = await casinosService.getPersonal();
      setPersonnel(data);
    } catch (err) {
      console.error('Error fetching personnel:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const handleToggleStatus = async (user) => {
    if (await confirm({
      title: user.activo ? '¿Desactivar Usuario?' : '¿Activar Usuario?',
      message: `¿Estás seguro de que deseas ${user.activo ? 'desactivar' : 'activar'} a ${user.nombre}?`,
      confirmText: user.activo ? 'Sí, Desactivar' : 'Sí, Activar',
      type: user.activo ? 'danger' : 'success'
    })) {
      try {
        setLoading(true);
        await casinosService.togglePersonal(user.id);
        await fetchPersonnel();
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredPersonnel = personnel.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.usuario.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-2xl font-bold">Gestión de Personal</h1>
          <p className="text-muted">Administración de Staff y Administradores del Sistema</p>
        </div>
        <Button onClick={() => navigate('/personal/nuevo')} className="flex-center gap-2">
           <UserPlus size={18} /> Nuevo Miembro
        </Button>
      </div>

      <Card style={{ marginBottom: '2rem' }}>
         <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
               type="text" 
               placeholder="Buscar por nombre o usuario..." 
               value={searchTerm}
               onChange={e => setSearchTerm(e.target.value)}
               style={{ 
                 width: '100%',
                 paddingLeft: '2.5rem', 
                 borderRadius: '12px', 
                 border: '1px solid var(--border-color)',
                 height: '45px',
                 backgroundColor: 'var(--card-background)',
                 color: 'var(--text-main)'
               }}
            />
         </div>
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading && personnel.length === 0 ? (
          <div className="flex-center py-10"><Loader2 className="spin" /></div>
        ) : (
          <table style={{ width: '100%' }}>
            <thead>
              <tr style={{ backgroundColor: 'rgba(var(--primary-color-rgb), 0.03)' }}>
                <th>Nombre</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredPersonnel.map((p, idx) => (
                  <motion.tr 
                    key={p.id} 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="hover-row"
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                         <div style={{ 
                           width: '32px', height: '32px', borderRadius: '8px', 
                           backgroundColor: p.role === 'Admin' ? 'var(--primary-color)' : 'var(--primary-light)',
                           color: p.role === 'Admin' ? '#fff' : 'var(--primary-color)',
                           display: 'flex', alignItems: 'center', justifyContent: 'center'
                         }}>
                            {p.role === 'Admin' ? <ShieldCheck size={16} /> : <Shield size={16} />}
                         </div>
                         <span style={{ fontWeight: 600 }}>{p.nombre}</span>
                      </div>
                    </td>
                    <td><div className="flex-center gap-2" style={{ justifyContent: 'flex-start', color: 'var(--text-muted)' }}><Shield size={14} />{p.usuario}</div></td>
                    <td>
                      <Badge type={p.role === 'Admin' ? 'info' : 'secondary'}>{p.role.toUpperCase()}</Badge>
                    </td>
                    <td>
                      <Badge type={p.activo ? 'success' : 'secondary'}>
                        {p.activo ? 'ACTIVO' : 'INACTIVO'}
                      </Badge>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                         <Button size="sm" variant="secondary" onClick={() => navigate(`/personal/editar/${p.id}`)} title="Editar">
                           <Edit3 size={16} />
                         </Button>
                         <Button 
                           size="sm" 
                           variant="secondary" 
                           onClick={() => handleToggleStatus(p)} 
                           title={p.activo ? "Desactivar" : "Activar"}
                           style={{ color: p.activo ? 'var(--danger-color)' : 'var(--green-500)' }}
                         >
                           {p.activo ? <UserX size={16} /> : <UserCheck size={16} />}
                         </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        )}
        {filteredPersonnel.length === 0 && !loading && (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No se encontraron miembros del personal.
          </div>
        )}
      </Card>
    </div>
  );
};

export default SystemUsersPanel;
