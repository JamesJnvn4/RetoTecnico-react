import React, { useState, useCallback, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmContext = createContext();

export const useConfirm = () => useContext(ConfirmContext);

export const ConfirmProvider = ({ children }) => {
  const [state, setState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Aceptar',
    cancelText: 'Cancelar',
    type: 'warning', // 'warning' | 'danger' | 'info'
    onConfirm: null,
    onCancel: null,
  });

  const confirm = useCallback(({ title, message, confirmText, cancelText, type }) => {
    return new Promise((resolve) => {
      setState({
        isOpen: true,
        title: title || '¿Estás seguro?',
        message: message || '',
        confirmText: confirmText || 'Aceptar',
        cancelText: cancelText || 'Cancelar',
        type: type || 'warning',
        onConfirm: () => {
          setState(prev => ({ ...prev, isOpen: false }));
          resolve(true);
        },
        onCancel: () => {
          setState(prev => ({ ...prev, isOpen: false }));
          resolve(false);
        },
      });
    });
  }, []);

  const typeColors = {
    warning: { bg: 'var(--yellow-100)', icon: 'var(--yellow-600)', btn: 'var(--yellow-500)' },
    danger: { bg: 'var(--red-100)', icon: 'var(--red-600)', btn: 'var(--red-500)' },
    info: { bg: 'var(--blue-100)', icon: 'var(--blue-600)', btn: 'var(--blue-500)' },
  };

  const colors = typeColors[state.type] || typeColors.warning;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      <AnimatePresence>
        {state.isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={state.onCancel}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10000,
              padding: '1rem',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 400 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '420px',
                backgroundColor: 'var(--card-background)',
                border: '1px solid var(--border-color)',
                borderRadius: '20px',
                boxShadow: '0 25px 60px -15px rgba(0,0,0,0.35)',
                overflow: 'hidden',
              }}
            >
              {/* Header con ícono */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '2rem 2rem 1rem',
                gap: '1rem',
              }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  backgroundColor: colors.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <AlertTriangle size={28} style={{ color: colors.icon }} />
                </div>

                <div style={{ textAlign: 'center' }}>
                  <h3 style={{
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    margin: '0 0 0.5rem',
                    color: 'var(--text-color)',
                  }}>
                    {state.title}
                  </h3>
                  <p style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-muted)',
                    margin: 0,
                    lineHeight: 1.5,
                  }}>
                    {state.message}
                  </p>
                </div>
              </div>

              {/* Botones */}
              <div style={{
                display: 'flex',
                gap: '0.75rem',
                padding: '1.25rem 2rem 2rem',
              }}>
                <button
                  onClick={state.onCancel}
                  style={{
                    flex: 1,
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'transparent',
                    color: 'var(--text-color)',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {state.cancelText}
                </button>
                <button
                  onClick={state.onConfirm}
                  style={{
                    flex: 1,
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: colors.btn,
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {state.confirmText}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
};
