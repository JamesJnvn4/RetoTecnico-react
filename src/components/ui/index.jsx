import React from 'react';

export const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseClass = 'btn';
  const variantClass = variant === 'primary' ? 'btn-primary' : 'btn-secondary';
  return (
    <button className={`${baseClass} ${variantClass} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Input = ({ label, error, value, ...props }) => {
  const inputProps = { ...props };
  if (value !== undefined) {
    inputProps.value = value;
  } else if (props.defaultValue === undefined) {
    inputProps.value = '';
  }

  return (
    <div className="mb-3">
      {label && <label>{label}</label>}
      <input {...inputProps} />
      {error && <span className="text-sm text-primary mt-1">{error}</span>}
    </div>
  );
};

export const TextArea = ({ label, error, value, ...props }) => {
  const inputProps = { ...props };
  if (value !== undefined) {
    inputProps.value = value;
  } else if (props.defaultValue === undefined) {
    inputProps.value = '';
  }

  return (
    <div className="mb-3">
      {label && <label>{label}</label>}
      <textarea {...inputProps} style={{ minHeight: '100px', resize: 'vertical' }} />
      {error && <span className="text-sm text-primary mt-1">{error}</span>}
    </div>
  );
};

export const Card = ({ children, title, footer, className = '', ...props }) => {
  return (
    <div className={`card ${className}`} {...props}>
      {title && <h3 className="mb-4">{title}</h3>}
      {children}
      {footer && <div className="mt-4 pt-4 border-theme">{footer}</div>}
    </div>
  );
};

export const Badge = ({ type = 'info', children }) => {
  const styles = {
    info: { bg: 'var(--blue-100)', text: 'var(--blue-700)' },
    success: { bg: 'var(--green-100)', text: 'var(--green-700)' },
    warning: { bg: 'var(--yellow-100)', text: 'var(--yellow-700)' },
    danger: { bg: 'var(--red-100)', text: 'var(--red-700)' },
  };
  
  const current = styles[type] || styles.info;
  
  return (
    <span style={{ 
      padding: '0.25rem 0.6rem', 
      borderRadius: '9999px', 
      fontSize: '0.75rem', 
      fontWeight: '600',
      backgroundColor: current.bg,
      color: current.text
    }}>
      {children}
    </span>
  );
};

export const GlassCard = ({ children, className = '' }) => (
  <div className={`bg-card ${className}`} style={{
    backdropFilter: 'blur(10px)',
    backgroundColor: 'var(--glass-bg)',
    borderColor: 'var(--glass-border)'
  }}>
    {children}
  </div>
);
