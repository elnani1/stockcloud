import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import pg from 'pg';
import { MongoClient } from 'mongodb';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
const mongo = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017');
const eventos = mongo.db(process.env.MONGODB_DB || 'stockcloud').collection('eventos_inventario');
const SECRET = process.env.SESSION_SECRET || 'cambia-esta-clave';
const app = express();

// Permite que el frontend local (puerto 3000) pueda pedir datos al backend (3001).
app.use((req, res, next) => {
  if (req.headers.origin === 'http://localhost:3000') {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());
app.use(cookieParser());

// ---------------------------------------------------------------------------
// SESIÓN: cookie firmada con HMAC. El token NO se guarda en localStorage.
// ---------------------------------------------------------------------------
function firmar(usuarioId) {
  const payload = usuarioId + '.' + Date.now();
  const firma = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return payload + '.' + firma;
}

function verificar(token) {
  if (!token) return null;
  const partes = String(token).split('.');
  if (partes.length !== 3) return null;
  const payload = partes[0] + '.' + partes[1];
  const esperada = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  const a = Buffer.from(partes[2]);
  const b = Buffer.from(esperada);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return Number(partes[0]);
}

function requireAuth(req, res, next) {
  const id = verificar(req.cookies?.sc_session);
  if (!id) return res.status(401).json({ ok: false, error: 'Inicia sesión' });
  req.usuarioId = id;
  next();
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

// ---------------------------------------------------------------------------
// EVENTOS EN MONGO: fuera de la transacción SQL. Si falla, no revertimos la
// venta: guardamos el error y el frontend lo ve en el campo eventosError.
// ---------------------------------------------------------------------------
async function emitirEvento(evento) {
  return eventos.insertOne(Object.assign({ fecha: new Date(), resuelta: false }, evento));
}

// ---------------------------------------------------------------------------
// SALUD: demuestra que ambas BD en la nube responden.
// ---------------------------------------------------------------------------
app.get('/health', asyncHandler(async (req, res) => {
  let sql = 'ok';
  try { await pool.query('select 1'); } catch (e) { sql = 'error: ' + e.message; }
  let nosql = 'ok';
  try { await eventos.findOne({}); } catch (e) { nosql = 'error: ' + e.message; }
  res.json({ ok: sql === 'ok' && nosql === 'ok', sql, nosql });
}));

// LOGIN va ANTES del middleware requireAuth.
app.post('/api/login', asyncHandler(async (req, res) => {
  const correo = String(req.body?.correo || '').trim().toLowerCase();
  const plano = req.body?.contraseña ?? req.body?.contrasena ?? req.body?.password ?? '';
  const { rows } = await pool.query(
    'select id, nombre, correo from usuarios where correo = $1 and crypt($2, password_hash) = password_hash',
    [correo, String(plano)]
  );
  if (!rows[0]) return res.status(401).json({ ok: false, error: 'Credenciales inválidas' });
  res.cookie('sc_session', firmar(rows[0].id), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000,
  });
  res.json({ ok: true, usuario: rows[0] });
}));

app.use('/api', requireAuth);

app.post('/api/logout', (req, res) => {
  res.clearCookie('sc_session');
  res.json({ ok: true });
});

app.get('/api/categorias', asyncHandler(async (req, res) => {
  const { rows } = await pool.query('select * from categorias order by nombre');
  res.json(rows);
}));

app.get('/api/proveedores', asyncHandler(async (req, res) => {
  const { rows } = await pool.query('select * from proveedores order by nombre');
  res.json(rows);
}));

const proveedorSchema = z.object({
  nombre: z.string().min(1), telefono: z.string().optional(), correo: z.string().optional(),
});

app.post('/api/proveedores', asyncHandler(async (req, res) => {
  const b = proveedorSchema.parse(req.body);
  const { rows } = await pool.query(
    'insert into proveedores(nombre, telefono, correo) values($1,$2,$3) returning *',
    [b.nombre, b.telefono || null, b.correo || null]
  );
  res.status(201).json({ ok: true, proveedor: rows[0] });
}));

app.put('/api/proveedores/:id', asyncHandler(async (req, res) => {
  const b = proveedorSchema.parse(req.body);
  const { rows } = await pool.query(
    'update proveedores set nombre=$1, telefono=$2, correo=$3 where id=$4 returning *',
    [b.nombre, b.telefono || null, b.correo || null, req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ ok: false, error: 'No encontrado' });
  res.json({ ok: true, proveedor: rows[0] });
}));

app.delete('/api/proveedores/:id', asyncHandler(async (req, res) => {
  const { rowCount } = await pool.query('delete from proveedores where id=$1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ ok: false, error: 'No encontrado' });
  res.json({ ok: true });
}));

app.get('/api/productos', asyncHandler(async (req, res) => {
  const q = String(req.query.q || '');
  const { rows } = await pool.query(
    'select * from vw_inventario where nombre ilike $1 order by nombre',
    ['%' + q + '%']
  );
  res.json(rows);
}));

const productoSchema = z.object({
  nombre: z.string().min(1), categoria_id: z.number().int().positive(),
  proveedor_id: z.number().int().positive(), precio: z.number().min(0),
  existencias: z.number().int().min(0), stock_minimo: z.number().int().min(0),
});

app.post('/api/productos', asyncHandler(async (req, res) => {
  const b = productoSchema.parse(req.body);
  const { rows } = await pool.query(
    'insert into productos(nombre,categoria_id,proveedor_id,precio,existencias,stock_minimo) values($1,$2,$3,$4,$5,$6) returning *',
    [b.nombre, b.categoria_id, b.proveedor_id, b.precio, b.existencias, b.stock_minimo]
  );
  res.status(201).json({ ok: true, producto: rows[0] });
}));

app.put('/api/productos/:id', asyncHandler(async (req, res) => {
  const b = productoSchema.parse(req.body);
  const { rows } = await pool.query(
    'update productos set nombre=$1,categoria_id=$2,proveedor_id=$3,precio=$4,existencias=$5,stock_minimo=$6 where id=$7 returning *',
    [b.nombre, b.categoria_id, b.proveedor_id, b.precio, b.existencias, b.stock_minimo, req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ ok: false, error: 'No encontrado' });
  res.json({ ok: true, producto: rows[0] });
}));

app.delete('/api/productos/:id', asyncHandler(async (req, res) => {
  const { rowCount } = await pool.query('update productos set activo=false where id=$1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ ok: false, error: 'No encontrado' });
  res.json({ ok: true });
}));

// ---------------------------------------------------------------------------
// EL PROCESO RELACIONAL: llama a la función transaccional de PostgreSQL.
// ---------------------------------------------------------------------------
const movimientoSchema = z.object({
  producto_id: z.number().int().positive(),
  tipo: z.enum(['entrada', 'salida']),
  cantidad: z.number().int().positive(),
  detalle: z.string().optional(),
});

app.post('/api/movimientos', asyncHandler(async (req, res) => {
  const b = movimientoSchema.parse(req.body);
  const { rows } = await pool.query(
    'select registrar_movimiento($1,$2,$3,$4,$5) as resultado',
    [b.producto_id, b.tipo, b.cantidad, req.usuarioId, b.detalle || null]
  );
  const r = rows[0].resultado;
  const nom = await pool.query('select nombre, stock_minimo from productos where id=$1', [b.producto_id]);
  let eventosError = null;
  try {
    await emitirEvento({
      tipo: 'movimiento_' + b.tipo, producto_id: b.producto_id,
      nombre_producto: nom.rows[0].nombre, existencias: r.existencias,
      stock_minimo: nom.rows[0].stock_minimo,
      detalle: b.detalle || 'Registro de ' + b.tipo + ' por ' + b.cantidad + ' unidades',
    });
    if (r.alerta) {
      await emitirEvento({
        tipo: 'stock_bajo', producto_id: b.producto_id,
        nombre_producto: nom.rows[0].nombre, existencias: r.existencias,
        stock_minimo: nom.rows[0].stock_minimo,
        detalle: 'Las existencias están por debajo del mínimo', resuelta: false,
      });
    }
  } catch (e) { eventosError = e.message; console.error('Mongo:', e.message); }
  res.status(201).json({ ok: true, movimiento_id: r.movimiento_id, existencias: r.existencias, alertaGenerada: r.alerta, eventosError });
}));

app.get('/api/inventario', asyncHandler(async (req, res) => {
  const estado = req.query.estado;
  let sql = 'select * from vw_inventario';
  const params = [];
  if (estado) { sql += ' where estado = $1'; params.push(estado); }
  sql += ' order by nombre';
  const { rows } = await pool.query(sql, params);
  res.json(rows);
}));

app.get('/api/dashboard', asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    "select (select count(*) from productos where activo) as total_productos, (select count(*) from vw_inventario where estado <> 'normal') as stock_bajo"
  );
  const recientes = await pool.query(
    'select m.id, m.tipo, m.cantidad, m.fecha, p.nombre from movimientos m join productos p on p.id=m.producto_id order by m.fecha desc limit 5'
  );
  res.json({ totalProductos: Number(rows[0].total_productos), stockBajo: Number(rows[0].stock_bajo), actividadReciente: recientes.rows });
}));

app.get('/api/historial', asyncHandler(async (req, res) => {
  const filtro = {};
  if (req.query.tipo) filtro.tipo = String(req.query.tipo);
  if (req.query.fecha) {
    const d = String(req.query.fecha);
    filtro.fecha = { $gte: new Date(d + 'T00:00:00Z'), $lte: new Date(d + 'T23:59:59Z') };
  }
  const lista = await eventos.find(filtro).sort({ fecha: -1 }).limit(200).toArray();
  res.json(lista);
}));

// El frontend existente se sirve desde el mismo servicio (sin CORS).
const buildDir = path.resolve(process.env.FRONTEND_BUILD || '../stockcloud-frontend-v2/build');
if (fs.existsSync(buildDir)) {
  app.use(express.static(buildDir));
  app.get(/^\/(?!api\/|health).*/, (req, res) => res.sendFile(path.join(buildDir, 'index.html')));
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ ok: false, error: err.message || 'Error interno' });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log('StockCloud API en http://localhost:' + port));
