# Sistema de Gestión Integral Don Mamino

Proyecto web para la pastelería Don Mamino desarrollado con arquitectura de 3 capas.

## Tecnologías utilizadas

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Base de datos: MySQL + MySQL Workbench
- Iconos: lucide-react
- Comunicación HTTP: Axios

## Estructura del proyecto

```text
don-mamino-portada/
│
├── frontend/                  # Capa de vista
│   ├── src/
│   │   ├── assets/images/      # Logo e imágenes de productos
│   │   ├── components/layout/  # TopBar, Navbar, Header
│   │   ├── components/home/    # Portada, categorías, productos, beneficios
│   │   ├── data/               # Datos temporales de productos
│   │   ├── pages/              # Páginas del sistema
│   │   ├── routes/             # Rutas de React
│   │   └── services/           # Conexión con API
│   └── package.json
│
├── backend/                   # Capa de negocio
│   ├── src/
│   │   ├── config/db.js        # Conexión a MySQL
│   │   └── app.js              # Servidor Express
│   ├── .env.example
│   └── package.json
│
├── database/                  # Capa de datos
│   ├── 01_create_database.sql
│   ├── 02_create_tables.sql
│   ├── 03_insert_data.sql
│   └── 04_queries_reports.sql
│
└── docs/
```

## Qué está listo en esta entrega

En esta primera parte se dejó lista la estructura general del proyecto y se desarrolló la portada principal de la página web de Don Mamino, tomando como referencia el diseño visual enviado.

La portada incluye:

- Barra superior con ubicación, horario y enlaces informativos.
- Menú principal con logo, Inicio, Productos, Personalizar tu pastel, Usuario y Carrito.
- Banner principal con texto comercial y botones.
- Sección de categorías.
- Colecciones destacadas con productos.
- Franja inferior de beneficios.

## Instalación del frontend

Desde la carpeta principal:

```bash
cd frontend
npm install
npm run dev
```

Luego abrir en el navegador:

```text
http://localhost:5173/
```

## Instalación del backend

Desde la carpeta principal:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

En Windows también puedes crear el archivo `.env` manualmente copiando el contenido de `.env.example`.

El backend se ejecuta en:

```text
http://localhost:3000/api
```

## Configuración de MySQL

1. Abrir MySQL Workbench.
2. Ejecutar primero `database/01_create_database.sql`.
3. Ejecutar luego `database/02_create_tables.sql`.
4. Ejecutar después `database/03_insert_data.sql`.
5. Las consultas de prueba están en `database/04_queries_reports.sql`.

## Configurar conexión a MySQL

En `backend/.env` coloca tu contraseña de MySQL:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=TU_CONTRASEÑA
DB_NAME=don_mamino
DB_PORT=3306
JWT_SECRET=don_mamino_secret_key
```

Si tu MySQL usa el puerto 3307, cambia:

```env
DB_PORT=3307
```

## Orden recomendado para continuar el desarrollo

1. Portada web. Ya iniciado.
2. Página de productos.
3. Login y registro.
4. Perfil del cliente.
5. Personalizar pastel.
6. Carrito y pago.
7. Dashboard administrador.
8. Gestión de productos.
9. Gestión de pedidos.
10. Conexión final con MySQL.

## Explicación para sustentar

El proyecto Don Mamino se organiza con arquitectura de 3 capas. La capa de vista está desarrollada en React y Tailwind CSS, la capa de negocio en Node.js con Express y la capa de datos en MySQL. Esta organización permite separar responsabilidades, facilitar el mantenimiento, reutilizar componentes y escalar el sistema por módulos.
