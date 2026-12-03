# StockCloud — Contrato API (Daniel → Osuna)

**Base URL:** la misma origen del frontend (ej. `https://tu-app.onrender.com`). Al estar en el mismo servicio **no hay CORS**. En local: `http://localhost:3001`.

## Reglas obligatorias para el frontend

1. Todas las peticiones van con `credentials: "include"` para enviar la cookie `HttpOnly`.
2. **Prohibido `localStorage`** para sesión o datos. Si una petición devuelve 401, redirige al Login.
3. Los `id` llegan como **texto** (`"1"`), porque PostgreSQL los devuelve como bigint. Usa `Number(id)` antes de comparar.
4. Muestra estados de carga y error; nunca dejes una tabla vacía sin mensaje.

## Cliente listo para copiar (`src/services/api.js`)

```js
const BASE = ""; // misma origen

export async function api(ruta, opciones = {}) {
  const res = await fetch(BASE + ruta, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...opciones,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !ruta.endsWith("/login")) {
    window.location.hash = "#/login";
  }
  if (!res.ok) throw new Error(data.error || "Error en la petición");
  return data;
}
```

## Endpoints

| # | Método | Ruta | Body / query | Respuesta | Pantalla |
|---|---|---|---|---|---|
| 1 | POST | `/api/login` | `{ "correo": "admin@stockcloud.mx", "contraseña": "123456" }` | `{ ok, usuario: { id, nombre, correo } }` + cookie | 1 Login |
| 2 | POST | `/api/logout` | — | `{ ok: true }` | Navbar |
| 3 | GET | `/api/dashboard` | — | `{ totalProductos, stockBajo, actividadReciente: [{ id, tipo, cantidad, fecha, nombre }] }` | 2 Panel |
| 4 | GET | `/api/productos?q=teclado` | `q` opcional | `[{ id, nombre, categoria, proveedor, precio, existencias, stock_minimo, estado }]` | 3 Catálogo |
| 5 | POST | `/api/productos` | `{ nombre, categoria_id, proveedor_id, precio, existencias, stock_minimo }` | `{ ok, producto }` | 3 Catálogo |
| 6 | PUT | `/api/productos/:id` | igual que arriba | `{ ok, producto }` | 3 Catálogo |
| 7 | DELETE | `/api/productos/:id` | — | `{ ok }` (borrado lógico) | 3 Catálogo |
| 8 | GET | `/api/categorias` | — | `[{ id, nombre, descripcion }]` | 3 formulario |
| 9 | GET | `/api/proveedores` | — | `[{ id, nombre, telefono, correo }]` | 4 Catálogo |
| 10 | POST/PUT | `/api/proveedores` `/:id` | `{ nombre, telefono, correo }` | `{ ok, proveedor }` | 4 Catálogo |
| 11 | DELETE | `/api/proveedores/:id` | — | `{ ok }` | 4 Catálogo |
| 12 | POST | `/api/movimientos` | `{ producto_id, tipo: "entrada"|"salida", cantidad, detalle? }` | `{ ok, movimiento_id, existencias, alertaGenerada, eventosError }` | 5 Movimientos |
| 13 | GET | `/api/inventario?estado=bajo` | `estado` opcional: `agotado|bajo|normal` | `[{ id, nombre, existencias, stock_minimo, estado, categoria, proveedor }]` | 6 Consulta |
| 14 | GET | `/api/historial?tipo=stock_bajo&fecha=2026-12-02` | filtros opcionales | `[{ _id, tipo, fecha, producto_id, nombre_producto, existencias, stock_minimo, detalle, resuelta }]` | 7 Historial |
| 15 | GET | `/health` | — | `{ ok, sql, nosql }` | evidencia |

## Respuestas reales verificadas (copiar como referencia)

```json
// GET /api/inventario
[{ "id": "1", "nombre": "Teclado USB", "existencias": 2, "stock_minimo": 5, "estado": "bajo", "categoria": "Periféricos", "proveedor": "TechSur" }]

// POST /api/movimientos (salida de 1 del Teclado)
{ "ok": true, "movimiento_id": "1", "existencias": 2, "alertaGenerada": true, "eventosError": null }

// GET /api/historial?tipo=stock_bajo
[{ "_id": "6b1078b0...", "fecha": "2026-12-02T19:59:44.999Z", "resuelta": false, "tipo": "stock_bajo", "producto_id": 1, "nombre_producto": "Teclado USB", "existencias": 2, "stock_minimo": 5, "detalle": "Las existencias están por debajo del mínimo" }]
```

## Códigos de error

| Código | Cuándo | Mensaje |
|---|---|---|
| 400 | Salida mayor al stock, dato inválido | `stock_insuficiente`, `cantidad_invalida`, ... |
| 401 | Sin sesión o credenciales malas | `Inicia sesión`, `Credenciales inválidas` |
| 404 | ID inexistente | `No encontrado` |
| 500 | Error de BD | mensaje del servidor |

Si `eventosError` llega con texto, MongoDB falló pero la operación SQL **sí se registró**: muestra un aviso, no un error rojo.

## Matriz de pruebas (jueves)

1. Login correcto → 200 y cookie `HttpOnly`.
2. Login incorrecto → 401.
3. Sin sesión → 401 en cualquier `/api`.
4. Salida de 99 unidades → 400 `stock_insuficiente` y stock sin cambios.
5. Entrada de 5 → existencias +5.
6. Salida de 2 → existencias -2 y movimiento registrado.
7. Al caer al mínimo → evento `stock_bajo` en `/api/historial`.
8. Producto con 0 → estado `agotado` en `/api/inventario`.
9. Duplicar categoría → error de `UNIQUE`.
10. Borrar producto con movimientos → `DELETE` lógico, no 500.
11. `/health` con ambas BD en `ok`.
12. Historial filtrado por `tipo` y por `fecha`.
