import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Card } from '../../components/ui';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Coins, Eye, EyeOff, Mail, Phone, X, MessageCircle, CreditCard } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const Login = () => {
  const [identifier, setIdentifier] = useState('100200300'); // ID de prueba (Client)
  const [password, setPassword] = useState('123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(identifier, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      backgroundColor: 'var(--background-color)',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: '100%', maxWidth: '420px' }}
      >
        {/* Logo + Nombre encima del card */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: '2rem',
          gap: '0.75rem',
        }}>
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '18px',
              backgroundColor: 'var(--primary-color)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px -4px rgba(239, 68, 68, 0.4)',
            }}
          >
            <Coins size={32} />
          </motion.div>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, color: 'var(--text-color)' }}>
              Plenit<span style={{ color: 'var(--primary-color)' }}>Coins</span>
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.25rem 0 0', letterSpacing: '0.05em' }}>
              LOYALTY & REWARDS ECOSYSTEM
            </p>
          </div>
        </div>

        {/* Card de Login */}
        <Card style={{
          borderRadius: '1.5rem',
          boxShadow: '0 25px 60px -15px rgba(0,0,0,0.25)',
          padding: '2rem',
        }}>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.35rem' }}>Bienvenido de nuevo</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>Ingresa tus credenciales para acceder</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Input
                label="Identificación / Tarjeta ID"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Ej: 100200300"
                required
              />

              <div style={{ position: 'relative' }}>
                <Input
                  label="Contraseña"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '38px',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    backgroundColor: 'var(--red-500)',
                    color: '#fff',
                    padding: '0.75rem 1rem',
                    fontSize: '0.85rem',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  ⚠ {error}
                </motion.div>
              )}

              <Button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: '0.5rem',
                  padding: '0.85rem',
                  borderRadius: '12px',
                  fontSize: '0.95rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  width: '100%',
                }}
              >
                {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                {!loading && <ChevronRight size={18} />}
              </Button>
            </div>
          </form>

          <div style={{
            marginTop: '1.75rem',
            textAlign: 'center',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}>
            ¿No tienes cuenta?{' '}
            <span
              onClick={() => setShowContactModal(true)}
              style={{ color: 'var(--primary-color)', fontWeight: 600, cursor: 'pointer' }}
            >
              Contacta soporte
            </span>
          </div>

          {/* Cuentas de demostración */}
          <div style={{
            marginTop: '1.25rem',
            padding: '1rem',
            borderRadius: '12px',
            border: '1px dashed var(--border-color)',
            backgroundColor: 'var(--background-color)',
          }}>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0 0 0.5rem', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              Acceso de Prueba
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => { setIdentifier('admin'); setPassword('admin123'); }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  background: identifier === 'admin' ? 'var(--primary-color)' : 'transparent',
                  color: identifier === 'admin' ? '#fff' : 'var(--text-color)',
                  cursor: 'pointer',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-sans)',
                  transition: 'all 0.2s ease',
                }}
              >
                👑 Admin
              </button>
              <button
                type="button"
                onClick={() => { setIdentifier('staff1'); setPassword('staff123'); }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  background: identifier === 'trabajador1' ? 'var(--primary-color)' : 'transparent',
                  color: identifier === 'trabajador1' ? '#fff' : 'var(--text-color)',
                  cursor: 'pointer',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-sans)',
                  transition: 'all 0.2s ease',
                }}
              >
                👷 Trabajador
              </button>
              <button
                type="button"
                onClick={() => { setIdentifier('100200300'); setPassword('123'); }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  background: identifier === '100200300' ? 'var(--primary-color)' : 'transparent',
                  color: identifier === '100200300' ? '#fff' : 'var(--text-color)',
                  cursor: 'pointer',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-sans)',
                  transition: 'all 0.2s ease',
                }}
              >
                🎰 Cliente
              </button>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <p style={{
          textAlign: 'center',
          fontSize: '0.7rem',
          color: 'var(--text-muted)',
          marginTop: '1.5rem',
        }}>
        </p>
      </motion.div>

      {/* Contact Modal */}
      <AnimatePresence>
        {showContactModal && (
          <div
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
            onClick={() => setShowContactModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{ width: '90%', maxWidth: '380px', backgroundColor: 'var(--card-background)', padding: '2rem', borderRadius: '24px', textAlign: 'center', position: 'relative' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setShowContactModal(false)}
                style={{ position: 'absolute', right: '1.5rem', top: '1.5rem', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>

              <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                <Mail size={24} />
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Datos de Contacto</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Ponte en contacto con el administrador del sistema para gestionar tu acceso.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <a
                  href="mailto:jnvn425@gmail.com"
                  style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderRadius: '12px', backgroundColor: 'var(--background-color)', textDecoration: 'none', color: 'inherit', border: '1px solid var(--border-color)' }}
                >
                  <Mail size={18} style={{ color: 'var(--primary-color)' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>jnvn425@gmail.com</span>
                </a>
                <a
                  href="https://wa.me/51918498655?text=Hola,%20necesito%20ayuda%20con%20mi%20cuenta%20en%20PlenitPedidos"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', borderRadius: '12px', backgroundColor: 'var(--background-color)', textDecoration: 'none', color: 'inherit', border: '1px solid var(--border-color)' }}
                >
                  <MessageCircle size={18} style={{ color: '#25D366' }} />
                  <div style={{ textAlign: 'left' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block' }}>WhatsApp</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>+51 918498655</span>
                  </div>
                </a>
              </div>

              <Button style={{ width: '100%', marginTop: '1.5rem' }} onClick={() => setShowContactModal(false)}>
                Entendido
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Login;
