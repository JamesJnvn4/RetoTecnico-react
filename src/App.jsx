import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ConfirmProvider } from './components/ConfirmModal';
import { MainLayout } from './layout/MainLayout';

// Pages
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Catalogo from './pages/Catalogo/Catalogo';
import PedidosList from './pages/Pedidos/PedidosList';
import PedidoForm from './pages/Pedidos/PedidoForm';
import SettingsPage from './pages/Settings/Settings.jsx';
import UsersPanel from './pages/Users/UsersPanel';
import SystemUsersPanel from './pages/Users/SystemUsersPanel';
import UserForm from './pages/Users/UserForm.jsx';
import PersonalForm from './pages/Users/PersonalForm';
import ProductosAdmin from './pages/Productos/ProductosAdmin.jsx';
import Movimientos from './pages/Movimientos/Movimientos.jsx';

// Css Global
import './App.css';

// Ruta para usuarios NO autenticados (Login)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Cargando...</div>;
  if (isAuthenticated) return <Navigate to="/" />;
  
  return children;
};

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Cargando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  return <MainLayout>{children}</MainLayout>;
};

// Ruta solo para Admin
const AdminRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();
  
  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Cargando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (user?.role !== 'Admin') return <Navigate to="/" />;
  
  return <MainLayout>{children}</MainLayout>;
};

// Ruta para Admin y Staff
const StaffRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();
  
  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Cargando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (user?.role !== 'Admin' && user?.role !== 'Staff' && user?.role !== 'User') return <Navigate to="/" />;
  
  return <MainLayout>{children}</MainLayout>;
};

// Ruta para Admin y Cliente (catálogo)
const CatalogoRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();
  
  if (loading) return <div className="flex-center" style={{ height: '100vh' }}>Cargando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (user?.role !== 'Admin' && user?.role !== 'Client') return <Navigate to="/" />;
  
  return <MainLayout>{children}</MainLayout>;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ConfirmProvider>
        <Router>
          <Routes>
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />
            
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            
            {/* Catálogo: Solo Admin y Cliente */}
            <Route path="/catalogo" element={
              <CatalogoRoute>
                <Catalogo />
              </CatalogoRoute>
            } />
            
            {/* Pedidos: Todos los roles autenticados */}
            <Route path="/pedidos" element={
              <ProtectedRoute>
                <PedidosList />
              </ProtectedRoute>
            } />

            <Route path="/movimientos" element={
              <ProtectedRoute>
                <Movimientos />
              </ProtectedRoute>
            } />
            
            {/* Nuevo Pedido: Solo Admin */}
            <Route path="/pedidos/nuevo" element={
              <AdminRoute>
                <PedidoForm />
              </AdminRoute>
            } />

            {/* Gestión de Catálogo: Solo Admin */}
            <Route path="/productos" element={
              <AdminRoute>
                <ProductosAdmin />
              </AdminRoute>
            } />

            <Route path="/settings" element={
              <AdminRoute>
                <SettingsPage />
              </AdminRoute>
            } />

            <Route path="/personal" element={
              <AdminRoute>
                <SystemUsersPanel />
              </AdminRoute>
            } />
            <Route path="/personal/nuevo" element={
              <AdminRoute>
                <PersonalForm />
              </AdminRoute>
            } />
            <Route path="/personal/editar/:id" element={
              <AdminRoute>
                <PersonalForm />
              </AdminRoute>
            } />
            <Route path="/usuarios" element={
              <AdminRoute>
                <UsersPanel />
              </AdminRoute>
            } />

            <Route path="/usuarios/nuevo" element={
              <AdminRoute>
                <UserForm />
              </AdminRoute>
            } />

            <Route path="/usuarios/editar/:id" element={
              <AdminRoute>
                <UserForm />
              </AdminRoute>
            } />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
        </ConfirmProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
