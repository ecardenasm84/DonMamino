-- Ver usuarios con su rol
SELECT 
    u.id_usuario,
    u.nombre_completo,
    u.usuario,
    u.correo,
    r.nombre AS rol
FROM usuarios u
INNER JOIN roles r ON u.id_rol = r.id_rol;

-- Ver clientes registrados
SELECT 
    c.id_cliente,
    u.nombre_completo,
    u.correo,
    c.direccion,
    c.referencia
FROM clientes c
INNER JOIN usuarios u ON c.id_usuario = u.id_usuario;

-- Ver trabajadores con perfil y sucursal
SELECT 
    t.id_trabajador,
    u.nombre_completo,
    p.nombre AS perfil,
    s.nombre AS sucursal,
    t.cargo
FROM trabajadores t
INNER JOIN usuarios u ON t.id_usuario = u.id_usuario
INNER JOIN perfiles p ON t.id_perfil = p.id_perfil
INNER JOIN sucursales s ON t.id_sucursal = s.id_sucursal;







-- Ver roles
SELECT * FROM roles;

-- Ver perfiles
SELECT * FROM perfiles;

-- Ver sucursales
SELECT * FROM sucursales;

-- Ver usuarios con su rol
SELECT 
    u.id_usuario,
    u.nombre_completo,
    u.usuario,
    u.correo,
    r.nombre AS rol
FROM usuarios u
INNER JOIN roles r ON u.id_rol = r.id_rol
ORDER BY u.id_usuario;

-- Ver clientes
SELECT 
    c.id_cliente,
    u.nombre_completo,
    u.usuario,
    u.correo,
    c.direccion,
    c.referencia
FROM clientes c
INNER JOIN usuarios u ON c.id_usuario = u.id_usuario;

-- Ver trabajadores con perfil y sucursal
SELECT 
    t.id_trabajador,
    u.nombre_completo,
    u.usuario,
    p.nombre AS perfil,
    s.nombre AS sucursal,
    t.cargo
FROM trabajadores t
INNER JOIN usuarios u ON t.id_usuario = u.id_usuario
INNER JOIN perfiles p ON t.id_perfil = p.id_perfil
INNER JOIN sucursales s ON t.id_sucursal = s.id_sucursal
ORDER BY t.id_trabajador;

-- Ver permisos por perfil
SELECT 
    p.nombre AS perfil,
    m.nombre AS modulo,
    pp.puede_ver,
    pp.puede_crear,
    pp.puede_editar,
    pp.puede_eliminar
FROM perfil_permisos pp
INNER JOIN perfiles p ON pp.id_perfil = p.id_perfil
INNER JOIN modulos m ON pp.id_modulo = m.id_modulo
ORDER BY p.id_perfil, m.id_modulo;



-- producto sucursal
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
  1 AS estado
FROM productos p
CROSS JOIN sucursales s
WHERE s.estado = 1;




USE don_mamino;

INSERT INTO productos
(id_categoria, nombre, descripcion, precio, precio_oferta, sku, imagen, destacado, estado, fecha_creacion)
SELECT
  (SELECT id_categoria FROM categorias WHERE nombre = 'Pasteles' LIMIT 1),
  'Pastel personalizado',
  'Pastel personalizado creado por el cliente.',
  0.00,
  NULL,
  'PER-001',
  '',
  1,
  'ACTIVO',
  NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM productos WHERE sku = 'PER-001'
);



-- realacionamois con las sucursales

INSERT INTO producto_sucursal
(id_producto, id_sucursal, stock, stock_minimo, estado)
SELECT
  p.id_producto,
  s.id_sucursal,
  100,
  5,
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