import React from 'react';
import { Card, Button, Input, Badge } from '../../components/ui';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Shield, Palette, Users, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const SettingsPage = () => {
   const { accentColor, setAccentColor, isDarkMode, toggleDarkMode } = useTheme();
   const { user } = useAuth();
   const navigate = useNavigate();
   const isAdmin = user?.role === 'Admin';

   const accentColors = [
      { color: '#ef4444', name: 'Rojo' },
      { color: '#3b82f6', name: 'Azul' },
      { color: '#10b981', name: 'Verde' },
      { color: '#f59e0b', name: 'Ámbar' },
      { color: '#8b5cf6', name: 'Violeta' },
      { color: '#ec4899', name: 'Rosa' },
      { color: '#06b6d4', name: 'Cyan' },
   ];

   return (
      <div>
         <div style={{ marginBottom: '2rem' }}>
            <h1 className="text-2xl font-bold">Configuración</h1>
            <p className="text-muted">Personaliza tu experiencia y gestiona tu cuenta</p>
         </div>

         <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Columna izquierda */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

               {/* Apariencia */}
               <Card title="Apariencia y Tema">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                     {/* Modo claro/oscuro */}
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                        <div>
                           <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.25rem' }}>Modo de Color</p>
                           <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Cambia entre tema claro y oscuro</p>
                        </div>
                        <Button variant="secondary" onClick={toggleDarkMode}>
                           {isDarkMode ? '☀ Modo Claro' : '🌙 Modo Oscuro'}
                        </Button>
                     </div>

                     {/* Paleta de colores */}
                     <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.75rem' }}>Color de Acento</p>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                           {accentColors.map(({ color, name }) => (
                              <div
                                 key={color}
                                 onClick={() => setAccentColor(color)}
                                 title={name}
                                 style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '10px',
                                    backgroundColor: color,
                                    cursor: 'pointer',
                                    border: accentColor === color ? '3px solid var(--text-color)' : '2px solid transparent',
                                    transition: 'transform 0.2s ease, border 0.2s ease',
                                    transform: accentColor === color ? 'scale(1.15)' : 'scale(1)',
                                 }}
                              />
                           ))}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                           <input
                              type="color"
                              value={accentColor}
                              onChange={(e) => setAccentColor(e.target.value)}
                              style={{
                                 width: '40px',
                                 height: '40px',
                                 padding: 0,
                                 border: 'none',
                                 cursor: 'pointer',
                                 borderRadius: '8px',
                              }}
                           />
                           <span style={{ fontFamily: 'monospace', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                              {accentColor.toUpperCase()}
                           </span>
                        </div>
                     </div>
                  </div>
               </Card>

               {/* Notificaciones */}
               <Card title="Notificaciones">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.875rem' }}>Alertas de nuevos pedidos</span>
                        <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                     </div>
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.875rem' }}>Reportes semanales por correo</span>
                        <input type="checkbox" style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                     </div>
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.875rem' }}>Actualizaciones del sistema</span>
                        <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                     </div>
                  </div>
               </Card>
            </div>

            {/* Columna derecha */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

               {/* Perfil de Usuario */}
               <Card title="Perfil de Usuario">
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                     <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary-color)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        fontWeight: 700,
                     }}>
                        {user?.name?.[0] || 'U'}
                     </div>
                      <div style={{ textAlign: 'center' }}>
                         <p style={{ fontWeight: 700, fontSize: '1.125rem', margin: '0 0 0.25rem 0' }}>{user?.displayName || user?.name}</p>
                         <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0 0 0.5rem 0' }}>ID: {user?.name}</p>
                         <Badge type="info">{user?.role}</Badge>
                      </div>
                  </div>

                   <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <Input label="Nombre de Perfil" defaultValue={user?.displayName || user?.name} disabled />
                      <Input label="Nivel de Acceso" defaultValue={user?.role} disabled />
                      <p className="text-xs text-muted" style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                        * Para cambios vinculados a la cuenta, contacte al administrador.
                      </p>
                   </div>
               </Card>

               {/* Gestión Administrativa (Solo Admin) */}
               {isAdmin && (
                  <Card title="Administración">
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {/* Gestión de Usuarios Sistema */}
                        <div style={{ padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-color)' }}>
                           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                                 <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Shield size={20} />
                                 </div>
                                 <div>
                                    <p style={{ fontWeight: 700, fontSize: '0.875rem', margin: 0 }}>Gestión de Usuarios</p>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Control de acceso y roles</p>
                                 </div>
                              </div>
                              <Button size="sm" onClick={() => navigate('/personal')}>Gestionar</Button>
                           </div>
                        </div>
                     </div>
                  </Card>
               )}

               {/* Seguridad (Restringido) */}
               <Card title="Seguridad">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: 0.6 }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                           <Lock size={18} style={{ color: 'var(--text-muted)' }} />
                           <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Cambiar Contraseña</span>
                        </div>
                        <Badge type="info" style={{ fontSize: '10px' }}>Solo Admin</Badge>
                     </div>
                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                           <Palette size={18} style={{ color: 'var(--text-muted)' }} />
                           <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Sesiones Activas</span>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>1 Sesión</span>
                     </div>
                  </div>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1rem', fontStyle: 'italic' }}>
                     * Por políticas de seguridad de la empresa, los cambios de credenciales deben solicitarse al administrador del sistema.
                  </p>
               </Card>
            </div>
         </div>
      </div>
   );
};

export default SettingsPage;
