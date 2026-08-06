USE don_mamino;

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE perfil_permisos;
TRUNCATE TABLE trabajadores;
TRUNCATE TABLE clientes;
TRUNCATE TABLE usuarios;
TRUNCATE TABLE modulos;
TRUNCATE TABLE sucursales;
TRUNCATE TABLE perfiles;
TRUNCATE TABLE roles;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 1. ROLES GENERALES
-- =====================================================

INSERT INTO roles (id_rol, nombre, descripcion, estado) VALUES
(1, 'CLIENTE', 'Usuario que realiza compras desde la pagina web', 1),
(2, 'TRABAJADOR', 'Usuario interno que accede al panel administrativo', 1);

-- =====================================================
-- 2. PERFILES DE TRABAJADOR
-- =====================================================

INSERT INTO perfiles (id_perfil, nombre, descripcion, estado) VALUES
(1, 'ADMINISTRADOR', 'Tiene acceso total al sistema: usuarios, productos, pedidos, inventario, sucursales, reportes y configuracion.', 1),
(2, 'VENDEDOR', 'Gestiona pedidos, clientes, pagos y seguimiento de ventas.', 1),
(3, 'ALMACEN', 'Gestiona productos, stock, entradas y salidas de inventario.', 1),
(4, 'REPOSTERO', 'Visualiza pedidos en preparacion y actualiza el avance de produccion.', 1),
(5, 'CAJERO', 'Registra pagos, confirma cobros y verifica metodos de pago.', 1);

-- =====================================================
-- 3. SUCURSALES
-- =====================================================

INSERT INTO sucursales (id_sucursal, nombre, direccion, distrito, telefono, estado) VALUES
(1, 'Don Mamino Monterrico', 'Av. Primavera 123', 'Santiago de Surco', '987654321', 1),
(2, 'Don Mamino Miraflores', 'Av. Larco 456', 'Miraflores', '987654322', 1),
(3, 'Don Mamino San Isidro', 'Av. Conquistadores 789', 'San Isidro', '987654323', 1),
(4, 'Don Mamino La Molina', 'Av. La Molina 321', 'La Molina', '987654324', 1);

-- =====================================================
-- 4. USUARIOS PARA LOGIN
-- id_rol = 1 CLIENTE
-- id_rol = 2 TRABAJADOR
-- =====================================================

INSERT INTO usuarios 
(id_usuario, id_rol, nombre_completo, usuario, correo, telefono, clave, estado) 
VALUES
(1, 1, 'Maria Fernandez Castillo', 'mariaf', 'maria.fernandez@gmail.com', '987654321', '123456', 1),
(2, 1, 'Luis Ramirez Torres', 'luisr', 'luis.ramirez@gmail.com', '987654322', '123456', 1),
(3, 1, 'Ana Torres Salazar', 'anat', 'ana.torres@gmail.com', '987654323', '123456', 1),
(4, 1, 'Jorge Castillo Flores', 'jorgec', 'jorge.castillo@gmail.com', '987654324', '123456', 1),

(5, 2, 'Administrador Don Mamino', 'admin', 'admin@donmamino.com', '999999999', '123456', 1),
(6, 2, 'Carlos Mendoza Perez', 'carlosm', 'carlos.mendoza@donmamino.com', '988111222', '123456', 1),
(7, 2, 'Rosa Salazar Medina', 'rosas', 'rosa.salazar@donmamino.com', '988111223', '123456', 1),
(8, 2, 'Pedro Huaman Rios', 'pedroh', 'pedro.huaman@donmamino.com', '988111224', '123456', 1),
(9, 2, 'Lucia Gomez Vargas', 'luciag', 'lucia.gomez@donmamino.com', '988111225', '123456', 1),
(10, 2, 'Miguel Paredes Soto', 'miguelp', 'miguel.paredes@donmamino.com', '988111226', '123456', 1);

-- =====================================================
-- 5. CLIENTES
-- =====================================================

INSERT INTO clientes 
(id_cliente, id_usuario, fecha_nacimiento, direccion, referencia) 
VALUES
(1, 1, '1995-05-15', 'Av. Primavera 123, Santiago de Surco, Lima', 'Frente al parque'),
(2, 2, '1990-08-22', 'Jr. Los Alamos 456, Miraflores, Lima', 'Edificio color beige'),
(3, 3, '1988-11-10', 'Av. Benavides 789, Santiago de Surco, Lima', 'Cerca al grifo'),
(4, 4, '1992-03-18', 'Calle Monte 321, San Isidro, Lima', 'Casa con reja negra');

-- =====================================================
-- 6. TRABAJADORES
-- =====================================================

INSERT INTO trabajadores 
(id_trabajador, id_usuario, id_perfil, id_sucursal, cargo, fecha_ingreso, estado) 
VALUES
(1, 5, 1, 1, 'Administrador general', '2026-06-01', 1),
(2, 6, 2, 1, 'Vendedor de tienda', '2026-06-01', 1),
(3, 7, 3, 1, 'Encargada de almacen', '2026-06-02', 1),
(4, 8, 4, 1, 'Repostero principal', '2026-06-02', 1),
(5, 9, 5, 2, 'Cajera', '2026-06-03', 1),
(6, 10, 2, 3, 'Vendedor de tienda', '2026-06-03', 1);

-- =====================================================
-- 7. MODULOS DEL SISTEMA ADMINISTRATIVO
-- =====================================================

INSERT INTO modulos 
(id_modulo, nombre, descripcion, ruta, icono, estado) 
VALUES
(1, 'Dashboard', 'Panel principal del administrador', '/admin/dashboard', 'home', 1),
(2, 'Pedidos', 'Gestion de pedidos de clientes', '/admin/pedidos', 'clipboard-list', 1),
(3, 'Productos', 'Gestion de productos', '/admin/productos', 'package', 1),
(4, 'Categorias', 'Gestion de categorias de productos', '/admin/categorias', 'grid', 1),
(5, 'Clientes', 'Gestion de clientes registrados', '/admin/clientes', 'users', 1),
(6, 'Usuarios', 'Gestion de usuarios trabajadores', '/admin/usuarios', 'user-cog', 1),
(7, 'Reportes', 'Reportes de ventas y productos', '/admin/reportes', 'bar-chart', 1),
(8, 'Configuracion', 'Configuracion general del sistema', '/admin/configuracion', 'settings', 1),
(9, 'Sucursales', 'Gestion de sucursales', '/admin/sucursales', 'building', 1),
(10, 'Metodos de pago', 'Gestion de metodos de pago', '/admin/metodos-pago', 'credit-card', 1),
(11, 'Perfiles y permisos', 'Gestion de perfiles y permisos de trabajadores', '/admin/perfiles-permisos', 'shield-check', 1),
(12, 'Inventario', 'Control de stock por sucursal', '/admin/inventario', 'boxes', 1),
(13, 'Modulos', 'Gestion de modulos del sistema', '/admin/modulos', 'key-round', 1);

-- =====================================================
-- 8. PERMISOS POR PERFIL
-- id_perfil:
-- 1 ADMINISTRADOR
-- 2 VENDEDOR
-- 3 ALMACEN
-- 4 REPOSTERO
-- 5 CAJERO
-- =====================================================

-- ADMINISTRADOR: acceso total a todos los modulos
INSERT INTO perfil_permisos 
(id_perfil, id_modulo, puede_ver, puede_crear, puede_editar, puede_eliminar)
SELECT 1, id_modulo, 1, 1, 1, 1 FROM modulos;

-- VENDEDOR: dashboard, pedidos, clientes, metodos de pago
INSERT INTO perfil_permisos 
(id_perfil, id_modulo, puede_ver, puede_crear, puede_editar, puede_eliminar) 
VALUES
(2, 1, 1, 0, 0, 0),
(2, 2, 1, 1, 1, 0),
(2, 5, 1, 0, 1, 0),
(2, 10, 1, 0, 0, 0);

-- ALMACEN: dashboard, productos, categorias, inventario
INSERT INTO perfil_permisos 
(id_perfil, id_modulo, puede_ver, puede_crear, puede_editar, puede_eliminar) 
VALUES
(3, 1, 1, 0, 0, 0),
(3, 3, 1, 1, 1, 0),
(3, 4, 1, 1, 1, 0),
(3, 12, 1, 1, 1, 0);

-- REPOSTERO: dashboard y pedidos
INSERT INTO perfil_permisos 
(id_perfil, id_modulo, puede_ver, puede_crear, puede_editar, puede_eliminar) 
VALUES
(4, 1, 1, 0, 0, 0),
(4, 2, 1, 0, 1, 0);

-- CAJERO: dashboard, pedidos y metodos de pago
INSERT INTO perfil_permisos 
(id_perfil, id_modulo, puede_ver, puede_crear, puede_editar, puede_eliminar) 
VALUES
(5, 1, 1, 0, 0, 0),
(5, 2, 1, 0, 1, 0),
(5, 10, 1, 1, 1, 0);



INSERT INTO categorias (nombre, descripcion, estado) VALUES
('Pasteles', 'Pasteles artesanales para cumpleaños, celebraciones y ocasiones especiales.', 1),
('Cupcakes', 'Cupcakes decorados y personalizados para compartir.', 1),
('Postres', 'Postres dulces, frescos y listos para disfrutar.', 1),
('Galletas', 'Galletas artesanales de distintos sabores.', 1),
('Por fechas', 'Productos especiales para cumpleaños, aniversarios y fechas importantes.', 1);


INSERT INTO productos 
(id_categoria, nombre, descripcion, precio, precio_oferta, sku, imagen, destacado, estado, fecha_creacion)
VALUES
-- PASTELES
((SELECT id_categoria FROM categorias WHERE nombre = 'Pasteles' LIMIT 1), 
'Frutos del Bosque', 'Pastel con frutos del bosque frescos.', 89.90, NULL, 'PAS-001', '/img/productos/frutos-bosque.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Pasteles' LIMIT 1), 
'Chocolate Supremo', 'Pastel de chocolate belga con crema artesanal.', 89.90, NULL, 'PAS-002', '/img/productos/chocolate-supremo.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Pasteles' LIMIT 1), 
'Floral Encanto', 'Pastel decorado con flores naturales.', 99.90, NULL, 'PAS-003', '/img/productos/floral-encanto.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Pasteles' LIMIT 1), 
'Torta de Chocolate', 'Clásica torta de chocolate con relleno cremoso.', 79.90, NULL, 'PAS-004', '/img/productos/torta-chocolate.jpg', 0, 1, NOW()),

-- CUPCAKES
((SELECT id_categoria FROM categorias WHERE nombre = 'Cupcakes' LIMIT 1), 
'Box Dulce Tentación', 'Caja de 6 cupcakes variados.', 69.90, NULL, 'CUP-001', '/img/productos/box-dulce-tentacion.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Cupcakes' LIMIT 1), 
'Cupcakes Vainilla', 'Cupcakes de vainilla con crema suave.', 39.90, NULL, 'CUP-002', '/img/productos/cupcakes-vainilla.jpg', 0, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Cupcakes' LIMIT 1), 
'Cupcakes Chocolate', 'Cupcakes de chocolate con cobertura cremosa.', 42.90, NULL, 'CUP-003', '/img/productos/cupcakes-chocolate.jpg', 0, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Cupcakes' LIMIT 1), 
'Cupcakes Decorados', 'Cupcakes personalizados para eventos.', 49.90, NULL, 'CUP-004', '/img/productos/cupcakes-decorados.jpg', 1, 1, NOW()),

-- POSTRES
((SELECT id_categoria FROM categorias WHERE nombre = 'Postres' LIMIT 1), 
'Cheesecake de Fresa', 'Cheesecake con salsa de fresa natural.', 65.90, NULL, 'POS-001', '/img/productos/cheesecake-fresa.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Postres' LIMIT 1), 
'Tres Leches Clásico', 'Postre tres leches suave y cremoso.', 59.90, NULL, 'POS-002', '/img/productos/tres-leches.jpg', 0, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Postres' LIMIT 1), 
'Pie de Limón', 'Pie de limón con merengue artesanal.', 55.90, NULL, 'POS-003', '/img/productos/pie-limon.jpg', 0, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Postres' LIMIT 1), 
'Tiramisú Don Mamino', 'Postre frío de café y crema.', 68.90, NULL, 'POS-004', '/img/productos/tiramisu.jpg', 1, 1, NOW()),

-- GALLETAS
((SELECT id_categoria FROM categorias WHERE nombre = 'Galletas' LIMIT 1), 
'Galletas Artesanales', 'Galletas caseras variadas.', 25.90, NULL, 'GAL-001', '/img/productos/galletas-artesanales.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Galletas' LIMIT 1), 
'Galletas Chispas de Chocolate', 'Galletas con chispas de chocolate.', 29.90, NULL, 'GAL-002', '/img/productos/galletas-chocolate.jpg', 0, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Galletas' LIMIT 1), 
'Galletas de Avena', 'Galletas de avena crocantes.', 24.90, NULL, 'GAL-003', '/img/productos/galletas-avena.jpg', 0, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Galletas' LIMIT 1), 
'Galletas Decoradas', 'Galletas decoradas para eventos.', 34.90, NULL, 'GAL-004', '/img/productos/galletas-decoradas.jpg', 1, 1, NOW()),

-- POR FECHAS
((SELECT id_categoria FROM categorias WHERE nombre = 'Por fechas' LIMIT 1), 
'Cumpleaños Especial', 'Pastel personalizado para cumpleaños.', 99.90, NULL, 'FEC-001', '/img/productos/cumpleanos-especial.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Por fechas' LIMIT 1), 
'Aniversario Dulce', 'Pastel especial para aniversarios.', 109.90, NULL, 'FEC-002', '/img/productos/aniversario-dulce.jpg', 0, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Por fechas' LIMIT 1), 
'Pack Celebración', 'Pack con pastel, cupcakes y galletas.', 129.90, NULL, 'FEC-003', '/img/productos/pack-celebracion.jpg', 1, 1, NOW()),

((SELECT id_categoria FROM categorias WHERE nombre = 'Por fechas' LIMIT 1), 
'Detalle Sorpresa', 'Postre especial para regalo.', 49.90, NULL, 'FEC-004', '/img/productos/detalle-sorpresa.jpg', 0, 1, NOW());



INSERT INTO metodos_pago (nombre, descripcion, estado) VALUES
('Tarjeta de crédito / débito', 'Visa, Mastercard, American Express', 1),
('Yape', 'Paga fácil y rápido con Yape', 1),
('Plin', 'Paga fácil y rápido con Plin', 1),
('Transferencia bancaria', 'Realiza tu pago desde tu banco', 1),
('Pago contra entrega', 'Paga al recibir tu pedido', 1)
ON DUPLICATE KEY UPDATE
descripcion = VALUES(descripcion),
estado = VALUES(estado);



INSERT INTO producto_sucursal 
(id_producto, id_sucursal, stock, stock_minimo, estado)
SELECT 
  p.id_producto,
  s.id_sucursal,
  CASE 
    WHEN s.id_sucursal = 1 THEN 20
    WHEN s.id_sucursal = 2 THEN 15
    WHEN s.id_sucursal = 3 THEN 12
    WHEN s.id_sucursal = 4 THEN 10
    ELSE 5
  END AS stock,
  3 AS stock_minimo,
  'DISPONIBLE' AS estado
FROM productos p
CROSS JOIN sucursales s
WHERE p.estado = 'ACTIVO'
  AND s.estado = 1
ON DUPLICATE KEY UPDATE
stock = VALUES(stock),
stock_minimo = VALUES(stock_minimo),
estado = 'DISPONIBLE';




USE don_mamino;

INSERT INTO personalizacion_opciones
(tipo, nombre, descripcion, imagen, precio_adicional, porciones, orden, estado)
VALUES
-- FORMA
('FORMA', 'Redondo', 'Forma clásica redonda para todo tipo de ocasión.', '', 0.00, NULL, 1, 1),
('FORMA', 'Cuadrado', 'Forma cuadrada ideal para compartir.', '', 0.00, NULL, 2, 1),
('FORMA', 'Corazón', 'Forma de corazón para fechas especiales.', '', 10.00, NULL, 3, 1),

-- TAMAÑO
('TAMANO', 'Pequeño', '8 porciones aproximadas.', '', 69.90, 8, 1, 1),
('TAMANO', 'Mediano', '12 porciones aproximadas.', '', 99.90, 12, 2, 1),
('TAMANO', 'Grande', '18 porciones aproximadas.', '', 129.90, 18, 3, 1),
('TAMANO', 'Extra grande', '24 porciones aproximadas.', '', 159.90, 24, 4, 1),

-- SABOR MASA
('SABOR_MASA', 'Vainilla', 'Bizcocho clásico de vainilla.', '', 0.00, NULL, 1, 1),
('SABOR_MASA', 'Chocolate', 'Bizcocho de chocolate.', '', 5.00, NULL, 2, 1),
('SABOR_MASA', 'Red Velvet', 'Bizcocho red velvet.', '', 8.00, NULL, 3, 1),
('SABOR_MASA', 'Zanahoria', 'Bizcocho de zanahoria.', '', 6.00, NULL, 4, 1),

-- RELLENO
('RELLENO', 'Chocolate', 'Bizcocho de chocolate con relleno cremoso.', '', 10.00, NULL, 1, 1),
('RELLENO', 'Dulce de leche', 'Relleno de dulce de leche con crema.', '', 8.00, NULL, 2, 1),
('RELLENO', 'Fresa', 'Relleno con crema y mermelada de fresa.', '', 8.00, NULL, 3, 1),
('RELLENO', 'Maracuyá', 'Crema de maracuyá natural.', '', 7.00, NULL, 4, 1),
('RELLENO', 'Frutos del bosque', 'Relleno de frutos del bosque.', '', 12.00, NULL, 5, 1),
('RELLENO', 'Oreo', 'Relleno con crema de Oreo.', '', 10.00, NULL, 6, 1),

-- DECORACION
('DECORACION', 'Clásica', 'Decoración con flores naturales o crema.', '', 10.00, NULL, 1, 1),
('DECORACION', 'Drip de chocolate', 'Cobertura con goteo de chocolate.', '', 15.00, NULL, 2, 1),
('DECORACION', 'Semi naked', 'Estilo rústico semi descubierto.', '', 12.00, NULL, 3, 1),
('DECORACION', 'Frutas frescas', 'Decoración con frutas de temporada.', '', 15.00, NULL, 4, 1),
('DECORACION', 'Chocolate', 'Decoración con virutas y detalles de chocolate.', '', 14.00, NULL, 5, 1),
('DECORACION', 'Degradado de color', 'Decoración con tonos degradados.', '', 18.00, NULL, 6, 1),

-- COLOR DECORACION
('COLOR_DECORACION', 'Crema', 'Color crema.', '', 0.00, NULL, 1, 1),
('COLOR_DECORACION', 'Rosa', 'Color rosa.', '', 0.00, NULL, 2, 1),
('COLOR_DECORACION', 'Lila', 'Color lila.', '', 0.00, NULL, 3, 1),
('COLOR_DECORACION', 'Verde', 'Color verde pastel.', '', 0.00, NULL, 4, 1),
('COLOR_DECORACION', 'Celeste', 'Color celeste.', '', 0.00, NULL, 5, 1),
('COLOR_DECORACION', 'Dorado', 'Color dorado.', '', 5.00, NULL, 6, 1),

-- COLOR MENSAJE
('COLOR_MENSAJE', 'Chocolate', 'Texto color chocolate.', '', 0.00, NULL, 1, 1),
('COLOR_MENSAJE', 'Rosa', 'Texto color rosa.', '', 0.00, NULL, 2, 1),
('COLOR_MENSAJE', 'Rojo', 'Texto color rojo.', '', 0.00, NULL, 3, 1),
('COLOR_MENSAJE', 'Dorado', 'Texto color dorado.', '', 5.00, NULL, 4, 1),

-- UBICACION MENSAJE
('UBICACION_MENSAJE', 'Sobre la parte superior', 'Mensaje ubicado arriba del pastel.', '', 0.00, NULL, 1, 1),
('UBICACION_MENSAJE', 'En el lateral del pastel', 'Mensaje ubicado al costado del pastel.', '', 0.00, NULL, 2, 1);









USE don_mamino;

START TRANSACTION;

-- 1. Crear la categoría Pasteles si no existe
INSERT INTO categorias (nombre, descripcion, estado)
SELECT 
  'Pasteles',
  'Pasteles y tortas personalizadas',
  1
WHERE NOT EXISTS (
  SELECT 1 
  FROM categorias 
  WHERE nombre = 'Pasteles'
);

-- 2. Volver a crear el producto base Pastel personalizado
INSERT INTO productos
(
  id_categoria,
  nombre,
  descripcion,
  precio,
  precio_oferta,
  sku,
  imagen,
  destacado,
  estado,
  fecha_creacion
)
SELECT
  c.id_categoria,
  'Pastel personalizado',
  'Producto base utilizado para registrar pasteles personalizados creados por el cliente.',
  0.00,
  NULL,
  'PER-001',
  NULL,
  0,
  'ACTIVO',
  NOW()
FROM categorias c
WHERE c.nombre = 'Pasteles'
  AND NOT EXISTS (
    SELECT 1
    FROM productos
    WHERE sku = 'PER-001'
  )
LIMIT 1;

-- 3. Relacionar el producto personalizado con todas tus sucursales
INSERT INTO producto_sucursal
(
  id_producto,
  id_sucursal,
  stock,
  stock_minimo,
  estado
)
SELECT
  p.id_producto,
  s.id_sucursal,
  999,
  1,
  'DISPONIBLE'
FROM productos p
CROSS JOIN sucursales s
WHERE p.sku = 'PER-001'
  AND NOT EXISTS (
    SELECT 1
    FROM producto_sucursal ps
    WHERE ps.id_producto = p.id_producto
      AND ps.id_sucursal = s.id_sucursal
  );

COMMIT;






USE don_mamino;

INSERT INTO modulos
(
  nombre,
  descripcion,
  ruta,
  icono,
  estado
)
VALUES
(
  'Inventario',
  'Control de stock y movimientos de inventario',
  '/admin/inventario',
  'package',
  1
)
ON DUPLICATE KEY UPDATE
  descripcion = VALUES(descripcion),
  ruta = VALUES(ruta),
  icono = VALUES(icono),
  estado = 1;

-- Administrador: acceso total
INSERT INTO perfil_permisos
(
  id_perfil,
  id_modulo,
  puede_ver,
  puede_crear,
  puede_editar,
  puede_eliminar
)
SELECT
  p.id_perfil,
  m.id_modulo,
  1,
  1,
  1,
  1
FROM perfiles p
INNER JOIN modulos m ON m.nombre = 'Inventario'
WHERE UPPER(p.nombre) = 'ADMINISTRADOR'
ON DUPLICATE KEY UPDATE
  puede_ver = 1,
  puede_crear = 1,
  puede_editar = 1,
  puede_eliminar = 1;

-- Otros perfiles: pueden ver, pero no todos deberían ajustar
INSERT INTO perfil_permisos
(
  id_perfil,
  id_modulo,
  puede_ver,
  puede_crear,
  puede_editar,
  puede_eliminar
)
SELECT
  p.id_perfil,
  m.id_modulo,
  1,
  0,
  0,
  0
FROM perfiles p
INNER JOIN modulos m ON m.nombre = 'Inventario'
WHERE UPPER(p.nombre) <> 'ADMINISTRADOR'
ON DUPLICATE KEY UPDATE
  puede_ver = 1;






UPDATE perfil_permisos pp
INNER JOIN perfiles p ON p.id_perfil = pp.id_perfil
INNER JOIN modulos m ON m.id_modulo = pp.id_modulo
SET 
  pp.puede_crear = 1,
  pp.puede_editar = 1
WHERE UPPER(p.nombre) = 'ALMACEN'
  AND m.nombre = 'Inventario';