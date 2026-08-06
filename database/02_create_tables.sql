DROP DATABASE IF EXISTS don_mamino;
CREATE DATABASE don_mamino CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE don_mamino;

-- =========================
-- 1. ROLES GENERALES
-- =========================
CREATE TABLE roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    estado TINYINT DEFAULT 1
);

-- =========================
-- 2. PERFILES DE TRABAJADOR
-- =========================
CREATE TABLE perfiles (
    id_perfil INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(200),
    estado TINYINT DEFAULT 1
);

-- =========================
-- 3. SUCURSALES
-- =========================
CREATE TABLE sucursales (
    id_sucursal INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(200),
    distrito VARCHAR(100),
    telefono VARCHAR(20),
    estado TINYINT DEFAULT 1
);

-- =========================
-- 4. USUARIOS LOGIN
-- =========================
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    id_rol INT NOT NULL,
    nombre_completo VARCHAR(120) NOT NULL,
    usuario VARCHAR(60) NOT NULL UNIQUE,
    correo VARCHAR(120) NOT NULL UNIQUE,
    telefono VARCHAR(20),
    clave VARCHAR(255) NOT NULL,
    estado TINYINT DEFAULT 1,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);



-- =========================
-- 7. MODULOS DEL SISTEMA
-- =========================
CREATE TABLE modulos (
    id_modulo INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    ruta VARCHAR(100),
    icono VARCHAR(50),
    estado TINYINT DEFAULT 1
);

-- =========================
-- 8. PERMISOS POR PERFIL
-- =========================
CREATE TABLE perfil_permisos (
    id_permiso INT AUTO_INCREMENT PRIMARY KEY,
    id_perfil INT NOT NULL,
    id_modulo INT NOT NULL,
    puede_ver TINYINT DEFAULT 0,
    puede_crear TINYINT DEFAULT 0,
    puede_editar TINYINT DEFAULT 0,
    puede_eliminar TINYINT DEFAULT 0,

    FOREIGN KEY (id_perfil) REFERENCES perfiles(id_perfil),
    FOREIGN KEY (id_modulo) REFERENCES modulos(id_modulo),

    UNIQUE (id_perfil, id_modulo)
);




-- =========================
-- 5. CLIENTES
-- =========================
CREATE TABLE clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    fecha_nacimiento DATE,
    direccion VARCHAR(200),
    referencia VARCHAR(200),

    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

-- =========================
-- 6. TRABAJADORES
-- =========================
CREATE TABLE trabajadores (
    id_trabajador INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    id_perfil INT NOT NULL,
    id_sucursal INT NOT NULL,
    cargo VARCHAR(100),
    fecha_ingreso DATE,
    estado TINYINT DEFAULT 1,

    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_perfil) REFERENCES perfiles(id_perfil),
    FOREIGN KEY (id_sucursal) REFERENCES sucursales(id_sucursal)
);

-- =========================
-- 7. CATEGORIAS
-- =========================
CREATE TABLE categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    estado TINYINT DEFAULT 1
);

-- =========================
-- 8. PRODUCTOS GENERALES
-- =========================
CREATE TABLE productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    precio_oferta DECIMAL(10,2),
    sku VARCHAR(50) UNIQUE,
    imagen VARCHAR(255),
    destacado TINYINT DEFAULT 0,
    estado ENUM('ACTIVO', 'INACTIVO') DEFAULT 'ACTIVO',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
);

-- =========================
-- 9. PRODUCTOS POR SUCURSAL
-- =========================
CREATE TABLE producto_sucursal (
    id_producto_sucursal INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    id_sucursal INT NOT NULL,
    stock INT DEFAULT 0,
    stock_minimo INT DEFAULT 5,
    estado ENUM('DISPONIBLE', 'AGOTADO', 'INACTIVO') DEFAULT 'DISPONIBLE',

    FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
    FOREIGN KEY (id_sucursal) REFERENCES sucursales(id_sucursal),

    UNIQUE (id_producto, id_sucursal)
);

-- =========================
-- 10. PEDIDOS
-- =========================
CREATE TABLE pedidos (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    codigo_pedido VARCHAR(30) NOT NULL UNIQUE,
    id_cliente INT NOT NULL,
    id_sucursal INT NOT NULL,
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega DATETIME,
    tipo_entrega ENUM('ENVIO_DOMICILIO', 'RECOJO_TIENDA') DEFAULT 'ENVIO_DOMICILIO',
    direccion_entrega VARCHAR(200),
    referencia VARCHAR(200),
    subtotal DECIMAL(10,2) NOT NULL,
    costo_envio DECIMAL(10,2) DEFAULT 0.00,
    descuento DECIMAL(10,2) DEFAULT 0.00,
    total DECIMAL(10,2) NOT NULL,
    estado ENUM('CONFIRMADO', 'EN_PREPARACION', 'EN_CAMINO', 'ENTREGADO', 'CANCELADO') DEFAULT 'CONFIRMADO',

    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
    FOREIGN KEY (id_sucursal) REFERENCES sucursales(id_sucursal)
);

-- =========================
-- 11. DETALLE DE PEDIDO
-- =========================
CREATE TABLE pedido_detalle (
    id_pedido_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido),
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);

-- =========================
-- 12. PERSONALIZACION DE PASTEL
-- =========================
CREATE TABLE personalizacion_pastel (
    id_personalizacion INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    forma ENUM('REDONDO', 'CUADRADO', 'CORAZON') NOT NULL,
    tamano ENUM('PEQUENO', 'MEDIANO', 'GRANDE', 'EXTRA_GRANDE') NOT NULL,
    porciones INT,
    sabor_masa VARCHAR(80),
    relleno VARCHAR(80),
    decoracion VARCHAR(100),
    color_predominante VARCHAR(50),
    mensaje VARCHAR(100),
    color_mensaje VARCHAR(50),
    ubicacion_mensaje ENUM('SUPERIOR', 'LATERAL'),
    precio_estimado DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido)
);

-- =========================
-- 13. METODOS DE PAGO
-- =========================
CREATE TABLE metodos_pago (
    id_metodo_pago INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    estado TINYINT DEFAULT 1
);

-- =========================
-- 14. PAGOS
-- =========================
CREATE TABLE pagos (
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_metodo_pago INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    estado_pago ENUM('PENDIENTE', 'PAGADO', 'RECHAZADO', 'ANULADO') DEFAULT 'PENDIENTE',
    codigo_operacion VARCHAR(80),
    fecha_pago TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido),
    FOREIGN KEY (id_metodo_pago) REFERENCES metodos_pago(id_metodo_pago)
);

-- =========================
-- 15. SEGUIMIENTO DEL PEDIDO
-- =========================
CREATE TABLE seguimiento_pedido (
    id_seguimiento INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    estado ENUM('CONFIRMADO', 'EN_PREPARACION', 'EN_CAMINO', 'ENTREGADO', 'CANCELADO') NOT NULL,
    descripcion VARCHAR(200),
    fecha_estado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido)
);

-- =========================
-- 16. MOVIMIENTOS DE INVENTARIO
-- =========================
CREATE TABLE movimientos_inventario (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    id_producto_sucursal INT NOT NULL,
    id_trabajador INT,
    tipo_movimiento ENUM('ENTRADA', 'SALIDA', 'AJUSTE') NOT NULL,
    cantidad INT NOT NULL,
    motivo VARCHAR(150),
    fecha_movimiento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_producto_sucursal) REFERENCES producto_sucursal(id_producto_sucursal),
    FOREIGN KEY (id_trabajador) REFERENCES trabajadores(id_trabajador)
);



CREATE TABLE IF NOT EXISTS personalizacion_opciones (
  id_opcion INT AUTO_INCREMENT PRIMARY KEY,
  tipo VARCHAR(50) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(200),
  imagen VARCHAR(255),
  precio_adicional DECIMAL(10,2) DEFAULT 0,
  porciones INT NULL,
  orden INT DEFAULT 1,
  estado TINYINT DEFAULT 1
);



ALTER TABLE carrito_detalle
ADD COLUMN es_personalizado TINYINT DEFAULT 0;

ALTER TABLE carrito_detalle
ADD COLUMN nombre_personalizado VARCHAR(150) NULL;

ALTER TABLE carrito_detalle
ADD COLUMN personalizacion_json LONGTEXT NULL;


ALTER TABLE personalizacion_pastel
MODIFY forma VARCHAR(80) NULL,
MODIFY tamano VARCHAR(80) NULL,
MODIFY sabor_masa VARCHAR(80) NULL,
MODIFY relleno VARCHAR(100) NULL,
MODIFY decoracion VARCHAR(100) NULL,
MODIFY color_predominante VARCHAR(80) NULL,
MODIFY mensaje VARCHAR(200) NULL,
MODIFY color_mensaje VARCHAR(80) NULL,
MODIFY ubicacion_mensaje VARCHAR(120) NULL,
MODIFY precio_estimado DECIMAL(10,2) NULL;

DESCRIBE personalizacion_pastel;




ALTER TABLE productos
MODIFY imagen VARCHAR(500) NULL;






USE don_mamino;

ALTER TABLE personalizacion_pastel
ADD COLUMN id_pedido_detalle INT NULL AFTER id_pedido;

ALTER TABLE personalizacion_pastel
ADD CONSTRAINT fk_personalizacion_pedido_detalle
FOREIGN KEY (id_pedido_detalle)
REFERENCES pedido_detalle(id_pedido_detalle);




ALTER TABLE movimientos_inventario
ADD COLUMN stock_anterior INT NULL AFTER cantidad;

ALTER TABLE movimientos_inventario
ADD COLUMN stock_nuevo INT NULL AFTER stock_anterior;

ALTER TABLE movimientos_inventario
ADD COLUMN referencia VARCHAR(100) NULL AFTER motivo;

ALTER TABLE movimientos_inventario
ADD COLUMN observacion VARCHAR(250) NULL AFTER referencia;

ALTER TABLE movimientos_inventario
ADD COLUMN id_pedido INT NULL AFTER id_trabajador;


ALTER TABLE movimientos_inventario
ADD CONSTRAINT fk_movimiento_pedido
FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido);