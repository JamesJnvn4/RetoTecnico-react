/* 
   ==========================================================================
   Script de Base de Datos - Sistema PlenitCoins (Casino Loyalty)
   Motor: SQL Server
   Versión: 2.1.0 (Security & Sync Update)
   ========================================================================== 
*/

USE master;
GO
IF EXISTS (SELECT * FROM sys.databases WHERE name = 'PlenitCoinsDB')
BEGIN
    DROP DATABASE PlenitCoinsDB;
END
GO
CREATE DATABASE PlenitCoinsDB;
GO
USE PlenitCoinsDB;
GO

/* 1. Niveles de Fidelidad
   -------------------------------------------------------------------------- */
CREATE TABLE Niveles (
    Id INT PRIMARY KEY,
    Nombre NVARCHAR(50) NOT NULL,
    RequisitoPuntos INT NOT NULL, -- Puntos necesarios para alcanzar este nivel
    ColorHex NVARCHAR(10), -- Para la UI
    Multiplicador DECIMAL(3,2) DEFAULT 1.00 -- Multiplicador de puntos ganado
);

INSERT INTO Niveles (Id, Nombre, RequisitoPuntos, ColorHex, Multiplicador) VALUES 
(1, 'Bronce', 0, '#cd7f32', 1.00),
(2, 'Plata', 5000, '#c0c0c0', 1.20),
(3, 'Oro', 15000, '#ffd700', 1.50),
(4, 'Platino', 50000, '#e5e4e2', 2.00);
GO

/* 2. Catálogo de Productos para Canje
   -------------------------------------------------------------------------- */
CREATE TABLE Productos (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(150) NOT NULL,
    Descripcion NVARCHAR(MAX),
    PrecioCoins INT NOT NULL, -- Costo en PlenitCoins
    Categoria NVARCHAR(50), -- 'Comida', 'Bebida', 'Créditos', 'Premios', 'Experiencias'
    Stock INT DEFAULT 0,
    ImagenURL NVARCHAR(MAX),
    NivelMinimoId INT DEFAULT 1,
    Activo BIT DEFAULT 1,

    CONSTRAINT FK_Productos_NivelMinimo FOREIGN KEY (NivelMinimoId) REFERENCES Niveles(Id)
);

-- Insertar productos seed (sincronizados con el frontend)
INSERT INTO Productos (Nombre, Descripcion, PrecioCoins, Categoria, Stock, ImagenURL, NivelMinimoId) VALUES 
('Cena Buffet Premium', 'Acceso total al buffet internacional en el restaurante principal', 1500, 'Comida', 50, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500', 1),
('Créditos de Juego S/ 100', 'Monto cargado directamente a su tarjeta de juego', 5000, 'Créditos', 999, 'https://images.unsplash.com/photo-1596838132731-dd9ce7efefef?w=500', 1),
('Estadía Hotel Suite', 'Una noche para dos personas con acceso a spa', 25000, 'Premios', 5, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500', 3),
('Botella de Whisky Et. Negra', 'Cortesía en zona VIP del casino', 12000, 'Bebida', 12, 'https://images.unsplash.com/photo-1527281473222-793895bf662b?w=500', 2);
GO

/* 3. Usuarios (Staff / Administradores)
   -------------------------------------------------------------------------- */
CREATE TABLE Staff (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Usuario NVARCHAR(50) NOT NULL UNIQUE,
    Nombre NVARCHAR(150) NOT NULL,
    PasswordHash VARBINARY(64) NOT NULL, -- HASH SHA2_512
    Salt UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    Role NVARCHAR(20) NOT NULL DEFAULT 'Staff', -- 'Admin', 'Staff', 'User'
    Activo BIT DEFAULT 1
);
GO

/* 4. Clientes (Jugadores)
   -------------------------------------------------------------------------- */
CREATE TABLE Clientes (
    Id INT IDENTITY(101,1) PRIMARY KEY, -- Empezamos en 101 para coincidir con mocks
    TarjetaID NVARCHAR(50) NOT NULL UNIQUE, -- El ID que el cliente usa para loguearse
    Nombre NVARCHAR(150) NOT NULL,
    Email NVARCHAR(150) UNIQUE,
    PasswordHash VARBINARY(64) NOT NULL, 
    Salt UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    PlenitCoins INT DEFAULT 0, -- Saldo actual de puntos
    NivelId INT DEFAULT 1,
    Activo BIT DEFAULT 1,
    FechaRegistro DATETIME DEFAULT GETDATE(),

    CONSTRAINT FK_Clientes_Niveles FOREIGN KEY (NivelId) REFERENCES Niveles(Id)
);
GO

/* 5. Historial de Movimientos de Puntos (Auditoría)
   -------------------------------------------------------------------------- */
CREATE TABLE MovimientosPuntos (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ClienteId INT NOT NULL,
    Tipo NVARCHAR(20) NOT NULL, -- 'GANANCIA', 'CANJE', 'AJUSTE_ADMIN'
    Cantidad INT NOT NULL, -- Puede ser positivo o negativo
    Descripcion NVARCHAR(255),
    Fecha DATETIME DEFAULT GETDATE(),
    UsuarioResponsableId INT NULL, -- ID del Staff si fue un ajuste manual

    CONSTRAINT FK_Movimiento_Cliente FOREIGN KEY (ClienteId) REFERENCES Clientes(Id)
);
GO

/* 6. Pedidos (Órdenes de Canje)
   -------------------------------------------------------------------------- */
CREATE TABLE Pedidos (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    NumeroPedido NVARCHAR(20) NOT NULL UNIQUE,
    ClienteId INT NOT NULL,
    TotalCoins INT NOT NULL,
    Estado NVARCHAR(20) DEFAULT 'Pendiente', -- 'Pendiente', 'En Preparación', 'Entregado', 'Anulado'
    CreadoPorStaffId INT NULL, -- ID del Staff que generó el pedido (NULL = generado por el cliente)
    FechaCreacion DATETIME DEFAULT GETDATE(),
    FechaActualizacion DATETIME DEFAULT GETDATE(),

    CONSTRAINT FK_Pedidos_Clientes FOREIGN KEY (ClienteId) REFERENCES Clientes(Id)
);
GO

/* 7. Detalle de Pedidos (Líneas de cada pedido)
   -------------------------------------------------------------------------- */
CREATE TABLE DetallePedidos (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    PedidoId INT NOT NULL,
    ProductoId INT NOT NULL,
    Cantidad INT DEFAULT 1,
    PrecioCoinsUnitario INT NOT NULL,

    CONSTRAINT FK_Detalle_Pedido FOREIGN KEY (PedidoId) REFERENCES Pedidos(Id),
    CONSTRAINT FK_Detalle_Producto FOREIGN KEY (ProductoId) REFERENCES Productos(Id)
);
GO

/* --------------------------------------------------------------------------
   PROCEDIMIENTOS ALMACENADOS - SEGURIDAD & AUTH
   -------------------------------------------------------------------------- */

-- Registro de Staff con Hashing
CREATE OR ALTER PROCEDURE sp_Auth_RegistrarStaff
    @Usuario NVARCHAR(50),
    @Nombre NVARCHAR(150),
    @Password NVARCHAR(MAX),
    @Role NVARCHAR(20)
AS
BEGIN
    DECLARE @Salt UNIQUEIDENTIFIER = NEWID();
    DECLARE @Hash VARBINARY(64);

    SET @Hash = HASHBYTES('SHA2_512', @Password + CAST(@Salt AS NVARCHAR(36)));

    INSERT INTO Staff (Usuario, Nombre, PasswordHash, Salt, Role)
    VALUES (@Usuario, @Nombre, @Hash, @Salt, @Role);
END
GO

-- Registro de Cliente con Hashing
CREATE OR ALTER PROCEDURE sp_Auth_RegistrarCliente
    @TarjetaID NVARCHAR(50),
    @Nombre NVARCHAR(150),
    @Password NVARCHAR(MAX),
    @Email NVARCHAR(150) = NULL,
    @Coins INT = 0
AS
BEGIN
    DECLARE @Salt UNIQUEIDENTIFIER = NEWID();
    DECLARE @Hash VARBINARY(64);

    SET @Hash = HASHBYTES('SHA2_512', @Password + CAST(@Salt AS NVARCHAR(36)));

    INSERT INTO Clientes (TarjetaID, Nombre, PasswordHash, Salt, Email, PlenitCoins)
    VALUES (@TarjetaID, @Nombre, @Hash, @Salt, @Email, @Coins);
END
GO

-- Login de Staff
CREATE OR ALTER PROCEDURE sp_Auth_LoginStaff
    @Usuario NVARCHAR(50),
    @Password NVARCHAR(MAX)
AS
BEGIN
    DECLARE @Id INT, @Salt UNIQUEIDENTIFIER, @HashGuardado VARBINARY(64);

    SELECT @Id = Id, @Salt = Salt, @HashGuardado = PasswordHash 
    FROM Staff WHERE Usuario = @Usuario AND Activo = 1;

    IF @Id IS NOT NULL AND @HashGuardado = HASHBYTES('SHA2_512', @Password + CAST(@Salt AS NVARCHAR(36)))
    BEGIN
        SELECT Id, Usuario, Nombre, Role, 'Success' as Status FROM Staff WHERE Id = @Id;
    END
    ELSE
    BEGIN
        SELECT 0 as Id, 'Invalid Credentials' as Status;
    END
END
GO

-- Login de Cliente (TarjetaID)
CREATE OR ALTER PROCEDURE sp_Auth_LoginCliente
    @TarjetaID NVARCHAR(50),
    @Password NVARCHAR(MAX)
AS
BEGIN
    DECLARE @Id INT, @Salt UNIQUEIDENTIFIER, @HashGuardado VARBINARY(64);

    SELECT @Id = Id, @Salt = Salt, @HashGuardado = PasswordHash 
    FROM Clientes WHERE TarjetaID = @TarjetaID AND Activo = 1;

    IF @Id IS NOT NULL AND @HashGuardado = HASHBYTES('SHA2_512', @Password + CAST(@Salt AS NVARCHAR(36)))
    BEGIN
        SELECT Id, TarjetaID, Nombre, PlenitCoins, NivelId, 'Success' as Status FROM Clientes WHERE Id = @Id;
    END
    ELSE
    BEGIN
        SELECT 0 as Id, 'Invalid Credentials' as Status;
    END
END
GO

/* --------------------------------------------------------------------------
   PROCEDIMIENTOS ALMACENADOS - PUNTOS & PEDIDOS
   -------------------------------------------------------------------------- */

-- Ajustar Puntos de un Cliente
CREATE OR ALTER PROCEDURE sp_Clientes_AjustarPuntos
    @ClienteId INT,
    @Cantidad INT,
    @UsuarioStaffId INT = NULL,
    @Motivo NVARCHAR(255)
AS
BEGIN
    BEGIN TRANSACTION;
    BEGIN TRY
        UPDATE Clientes SET PlenitCoins = PlenitCoins + @Cantidad WHERE Id = @ClienteId;
        
        IF (SELECT PlenitCoins FROM Clientes WHERE Id = @ClienteId) < 0
            THROW 60001, 'Saldo insuficiente.', 1;

        INSERT INTO MovimientosPuntos (ClienteId, Tipo, Cantidad, Descripcion, UsuarioResponsableId)
        VALUES (@ClienteId, 'AJUSTE', @Cantidad, @Motivo, @UsuarioStaffId);

        -- Recalcular Nivel
        UPDATE Clientes SET NivelId = (SELECT TOP 1 Id FROM Niveles WHERE PlenitCoins >= RequisitoPuntos ORDER BY RequisitoPuntos DESC)
        WHERE Id = @ClienteId;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION; THROW;
    END CATCH
END
GO

-- Crear Pedido
CREATE OR ALTER PROCEDURE sp_Pedidos_Crear
    @NumeroPedido NVARCHAR(20),
    @ClienteId INT,
    @TotalCoins INT,
    @CreadoPorStaffId INT = NULL
AS
BEGIN
    BEGIN TRANSACTION;
    BEGIN TRY
        IF (SELECT PlenitCoins FROM Clientes WHERE Id = @ClienteId) < @TotalCoins
            THROW 60003, 'Saldo insuficiente para el pedido.', 1;

        UPDATE Clientes SET PlenitCoins = PlenitCoins - @TotalCoins WHERE Id = @ClienteId;

        INSERT INTO Pedidos (NumeroPedido, ClienteId, TotalCoins, CreadoPorStaffId)
        VALUES (@NumeroPedido, @ClienteId, @TotalCoins, @CreadoPorStaffId);

        DECLARE @PedidoId INT = SCOPE_IDENTITY();

        INSERT INTO MovimientosPuntos (ClienteId, Tipo, Cantidad, Descripcion, UsuarioResponsableId)
        VALUES (@ClienteId, 'CANJE', -@TotalCoins, 'Pedido: ' + @NumeroPedido, @CreadoPorStaffId);

        SELECT @PedidoId AS PedidoId;
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION; THROW;
    END CATCH
END
GO

-- Actualizar Datos de Cliente (Nombre, Email, Nivel)
CREATE OR ALTER PROCEDURE sp_Clientes_Actualizar
    @Id INT,
    @Nombre NVARCHAR(150),
    @Email NVARCHAR(150),
    @NivelId INT
AS
BEGIN
    UPDATE Clientes 
    SET Nombre = @Nombre, 
        Email = @Email, 
        NivelId = @NivelId
    WHERE Id = @Id;
END
GO

-- Eliminación Lógica de Cliente
CREATE OR ALTER PROCEDURE sp_Clientes_Eliminar
    @Id INT
AS
BEGIN
    UPDATE Clientes SET Activo = 0 WHERE Id = @Id;
END
GO

/* --------------------------------------------------------------------------
   SEMILLAS DE DATOS DE PRUEBA (Utilizando procedimientos registrados)
   -------------------------------------------------------------------------- */

-- Insertar Staff
EXEC sp_Auth_RegistrarStaff 'admin', 'Administrador Casino', 'admin123', 'Admin';
EXEC sp_Auth_RegistrarStaff 'staff1', 'Operador VIP', 'staff123', 'Staff';
EXEC sp_Auth_RegistrarStaff 'trabajador1', 'Operador Entrega', 'user123', 'User';

-- Insertar Clientes
EXEC sp_Auth_RegistrarCliente '100200300', 'Roberto Torres', '123', 'roberto@casino.com', 12500;
EXEC sp_Auth_RegistrarCliente '400500600', 'Elena Vizcarra', '123', 'elena@casino.com', 45000;
EXEC sp_Auth_RegistrarCliente '700800900', 'Carlos Slim', '123', 'carlos@casino.com', 850;
GO

-- Forzar Nivel de Elena a Nivel 3 (Oro) ya que el registro pone 1 por defecto
UPDATE Clientes SET NivelId = 3 WHERE TarjetaID = '400500600';
UPDATE Clientes SET NivelId = 2 WHERE TarjetaID = '100200300';
GO
