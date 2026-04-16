import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, LogOut, Package, LayoutDashboard, Settings, User, Bell, Coins, Gift, ShoppingBag, History, ShieldCheck } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const Header = () => {
  const { user, logout, getSessionTimeLeft } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();

  const roleBadge = user?.role === 'Admin' || user?.role === 'Staff'
    ? { bg: 'var(--red-100)', color: 'var(--red-700)', label: '🛡 Staff' }
    : { bg: 'var(--primary-light)', color: 'var(--primary-color)', label: '🃏 Cliente' };

  return (
    <header className="header" style={{
      height: '70px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backgroundColor: 'var(--header-background)',
      borderBottom: '1px solid var(--header-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
          Plenit<span className="logo-accent">Coins</span>
        </h2>
      </div>

      {/* Acciones derecha */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Timer de sesión */}
        <span style={{
          fontSize: '0.7rem',
          color: 'var(--text-muted)',
          padding: '0.3rem 0.6rem',
          borderRadius: '8px',
          backgroundColor: 'var(--background-color)',
          border: '1px solid var(--border-color)',
        }}>
          ⏱ {getSessionTimeLeft()} min
        </span>

        {/* Botón notificaciones */}
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
            background: 'transparent',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          <Bell size={18} />
        </button>

        {/* Botón tema */}
        <button
          onClick={toggleDarkMode}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
            background: 'transparent',
            color: 'var(--text-color)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          title={isDarkMode ? 'Modo Claro' : 'Modo Oscuro'}
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Separador */}
        <div style={{
          width: '1px',
          height: '32px',
          backgroundColor: 'var(--border-color)',
          margin: '0 0.25rem',
        }} />

        {/* Panel de usuario */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.4rem 0.75rem',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--card-background)',
        }}>
          {/* Avatar */}
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            backgroundColor: 'var(--primary-color)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.875rem',
            flexShrink: 0,
          }}>
            {user?.name?.[0] || 'U'}
          </div>

          {/* Info */}
          <div style={{ lineHeight: 1.3 }}>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-color)' }}>
              {user?.name}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{
                fontSize: '0.6rem',
                fontWeight: 700,
                padding: '0.1rem 0.4rem',
                borderRadius: '4px',
                backgroundColor: roleBadge.bg,
                color: roleBadge.color,
              }}>
                {roleBadge.label}
              </span>
            </div>
          </div>

          {/* Cerrar Sesión */}
          <button
            onClick={logout}
            title="Cerrar Sesión"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              color: 'var(--primary-color)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              marginLeft: '0.25rem',
            }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export const Sidebar = () => {
  const { user } = useAuth();
  
  const menuItems = [
    { name: 'Inicio', icon: <LayoutDashboard size={20} />, path: '/', roles: ['Admin', 'Staff', 'Client'] },
    { name: 'Catálogo', icon: <Gift size={20} />, path: '/catalogo', roles: ['Admin', 'Client'] },
    { name: 'Movimientos', icon: <History size={20} />, path: '/movimientos', roles: ['Admin', 'Client'] },
    { name: 'Pedidos', icon: <Package size={20} />, path: '/pedidos', roles: ['Admin', 'Staff', 'Client'] },
    { name: 'Productos', icon: <ShoppingBag size={20} />, path: '/productos', roles: ['Admin'] },
    { name: 'Gestión Clientes', icon: <User size={20} />, path: '/usuarios', roles: ['Admin'] },
    { name: 'Gestión Personal', icon: <ShieldCheck size={20} />, path: '/personal', roles: ['Admin'] },
    { name: 'Ajustes', icon: <Settings size={20} />, path: '/settings', roles: ['Admin'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className="sidebar" style={{
      display: 'flex',
      flexDirection: 'column',
      width: '280px',
      height: '100vh',
      position: 'sticky',
      top: 0,
      padding: '1.5rem 1rem',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', marginBottom: '2rem' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          backgroundColor: 'var(--primary-color)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Coins size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-color)', lineHeight: 1.2 }}>
            Plenit<span style={{ color: 'var(--primary-color)' }}>Coins</span>
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            CASINO LOYALTY
          </div>
        </div>
      </div>

      {/* Navegación */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
        {filteredMenu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            style={{
              borderRadius: '12px',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            {item.icon}
            <span style={{ fontWeight: 500 }}>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer / Balance Card */}
      {user?.role === 'Client' && (
        <div style={{
          padding: '1.25rem',
          borderRadius: '14px',
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--card-background)',
        }}>
           <p style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', margin: 0, letterSpacing: '0.05em' }}>MI BALANCE</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <Coins size={20} style={{ color: 'var(--primary-color)' }} />
              <span style={{ fontSize: '1.25rem', fontWeight: 900 }}>{(user?.coins ?? 0).toLocaleString()}</span>
            </div>
           <div style={{ marginTop: '0.75rem', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              Ahorra para recompensas VIP
           </div>
        </div>
      )}
    </aside>
  );
};

export const MainLayout = ({ children }) => {
  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: 'var(--background-color)',
    }}>
      <Sidebar />
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minWidth: 0,
      }}>
        <Header />
        <main style={{ flex: 1, padding: '1.5rem 2rem', overflowY: 'auto' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
