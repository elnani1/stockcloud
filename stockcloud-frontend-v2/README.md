# StockCloud - Frontend Interactivo (Sin Backend)

Versión 100% frontend e interactiva de **StockCloud**. No requiere configurar bases de datos ni levantar un servidor backend: todos los productos, proveedores, movimientos y alertas se guardan de forma interactiva en el almacenamiento local del navegador (`localStorage`).

## Estructura del Frontend

```text
stockcloud-frontend-v2/
├── public/
│   ├── assets/
│   │   └── logo.svg
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Sidebar.js
│   │   ├── Navbar.js
│   │   └── AlertasBadge.js
│   ├── pages/
│   │   ├── Login.js          # 1. Login
│   │   ├── Dashboard.js      # 2. Panel principal
│   │   ├── Productos.js      # 3. Catálogo de productos (Crear, Editar, Eliminar, Buscar)
│   │   ├── Proveedores.js    # 4. Catálogo de proveedores (Crear, Editar, Eliminar, Buscar)
│   │   ├── Movimientos.js    # 5. Registro de entradas/salidas con disparo automático de alertas
│   │   ├── Inventario.js     # 6. Consulta de inventario con filtros
│   │   └── Historial.js      # 7. Historial de actividad, alertas y visor JSON
│   ├── services/
│   │   └── mockDatabase.js   # Datos semilla y persistencia local
│   ├── styles/
│   │   └── main.css
│   ├── App.js
│   └── index.js
└── package.json
```

## Cómo ejecutarlo

```bash
npm install
npm start
```
