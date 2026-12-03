# StockCloud — Backend

API REST del sistema de inventario. Usa PostgreSQL (Supabase) para los datos transaccionales y MongoDB Atlas para el historial de eventos y alertas.

## Requisitos

- Node.js 18 o superior
- Proyecto en Supabase y clúster en MongoDB Atlas

## Configuración

```bash
cp .env.example .env
# Editar DATABASE_URL, MONGODB_URI, MONGODB_DB y SESSION_SECRET
psql "$DATABASE_URL" -f db/schema.sql
psql "$DATABASE_URL" -f db/seed.sql
```

## Ejecución

```bash
npm install
npm start
# Comprobar: http://localhost:3001/health
```

## Endpoints

Autenticación: `POST /api/login`, `POST /api/logout`.
Catálogos: `GET/POST/PUT/DELETE /api/productos` y `/api/proveedores`, `GET /api/categorias`.
Procesos: `POST /api/movimientos` (transacción en PostgreSQL + evento en MongoDB).
Consultas: `GET /api/dashboard`, `GET /api/inventario`, `GET /api/historial`.

El detalle de peticiones y respuestas está en `docs/CONTRATO_API.md`.