# PlenitCoins - Loyalty & Rewards Ecosystem 🎰💰

Este proyecto es una plataforma moderna de gestión de fidelidad para casinos, diseñada para centralizar la gamificación, el control de puntos (PlenitCoins) y la administración de usuarios y pedidos.

## 🏗️ Arquitectura del Proyecto

El sistema está construido como una Single Page Application (SPA) utilizando **React** y **Vite**, enfocándose en una experiencia de usuario (UX) fluida con micro-animaciones y un diseño premium.

### Tecnologías Core
- **Frontend**: React 18+ con Hooks y Context API.
- **Estilos**: CSS Vanilla con variables dinámicas y soporte nativo para **Dark/Light Mode**.
- **Animaciones**: Framer Motion para transiciones suaves y Feedback visual.
- **Iconografía**: Lucide React.
- **Comunicación**: Axios con interceptores para gestión de tokens JWT.

---

## 🧠 Lógica de Negocio

### 1. Sistema de Puntos (PlenitCoins)
La moneda del sistema son los **PlenitCoins**. Los usuarios ganan monedas a través de la interacción (Slot Machine) o mediante ajustes administrativos y las canjean por productos del catálogo.

### 2. Ciclo de Premios (Slot Machine)
- **Generación**: El Dashboard incluye una Slot Machine gamificada.
- **Seguridad**: Para evitar manipulaciones locales, cada premio ganado genera un hash de firma digital (HMAC-SHA256) en el frontend ([crypto.js](src/utils/crypto.js)) utilizando una clave secreta (`VITE_SLOT_SECRET`).
- **Validación**: El backend recibe este hash, valida la integridad de la transacción y actualiza el saldo del cliente.

### 3. Niveles de Lealtad
El sistema calcula automáticamente el nivel del usuario basado en sus puntos acumulados:
- **BRONCE**: Nivel base (Multiplicador x1).
- **PLATA**: Requisito > 5,000 pts (Multiplicador x1.2).
- **ORO**: Requisito > 15,000 pts (Multiplicador x1.5).
- **PLATINO**: Requisito > 30,000 pts (Multiplicador x2.0).

### 4. Flujo de Pedidos (Redención)
1. **Canje**: El usuario selecciona productos del catálogo.
2. **Validación**: Se verifica saldo y stock.
3. **Estado**: Los pedidos inician en `Pendiente` y avanzan a `En Preparación`, `Entregado` o `Anulado`.
4. **Descuento**: Los puntos se descuentan en el momento de la confirmación del pedido.

---

## 📦 Módulos del Sistema

### 🔐 Autenticación & Seguridad
- **RBAC (Role Based Access Control)**: Diferenciación estricta entre **Clients** (Acceso a juegos y catálogo) y **Staff/Admin** (Acceso a gestión y reportes).
- **Protección de Rutas**: Componentes `AdminRoute` y `ProtectedRoute` aseguran que el acceso sea acorde al token JWT.

### 🏠 Dashboard
Hub dinámico que muestra:
- Estadísticas en tiempo real (Saldo, Nivel, Próximo Rango).
- Acceso rápido a pedidos y catálogo.
- **Slot Machine** nativa con lógica de probabilidad y firma de premios.

### 🏪 Gestión de Catálogo & Productos
- Administración total de productos: imágenes, categorías, precios en coins y estado (Activo/Inactivo).
- Filtros avanzados por categoría y búsqueda textual.

### 👥 Gestión de Usuarios (Separación de Entidades)
- **Gestión de Clientes**: Enfoque en tarjetas ID de fidelidad y balances de puntos.
- **Gestión de Personal**: Enfoque en accesos al sistema, logins y roles administrativos. No utiliza correo electrónico por diseño de base de datos.

### 📜 Historial de Movimientos
Auditoría completa de cada punto ganado o gastado, permitiendo trazabilidad total de la economía del casino.

---

## 🛠️ Desarrollo y Configuración

### Variables de Entorno (`.env`)
```env
VITE_API_URL=http://tu-api-url.com
VITE_SLOT_SECRET=PlenitSlot#2026SecureKey
```

### Comandos Útiles
- `npm install`: Instalación de dependencias.
- `npm run dev`: Inicia el servidor de desarrollo.
- `npm run build`: Generá el bundle optimizado para producción.

---

## 🎨 Guía de Estilo
El proyecto utiliza un sistema de variables CSS (`:root`) que permite cambiar el "Color de Acento" dinámicamente desde la configuración del usuario, manteniendo la armonía visual en todo el ecosistema.
