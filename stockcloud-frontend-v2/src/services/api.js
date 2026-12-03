// Archivo listo para copiar a src/services/api.js
const BASE = (typeof window !== 'undefined' && window.location.port === '3000')
  ? 'http://localhost:3001'
  : '';

const TRADUCCION = {
  stock_insuficiente: 'No hay existencias suficientes para esa salida.',
  cantidad_invalida: 'La cantidad debe ser un número positivo.',
  'Credenciales inválidas': 'Correo o contraseña incorrectos.',
  'Inicia sesión': 'Inicia sesión para continuar.',
  producto_no_existe: 'Ese producto ya no existe.',
};

export async function api(ruta, opciones = {}) {
  const res = await fetch(BASE + ruta, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opciones,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const mensaje = TRADUCCION[data.error] || data.error || 'Algo salió mal';
    const err = new Error(mensaje);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function login(correo, contraseña) {
  return api('/api/login', { method: 'POST', body: JSON.stringify({ correo, contraseña }) });
}

export async function logout() {
  return api('/api/logout', { method: 'POST' });
}

export async function cargarDatos() {
  const [productos, categorias, proveedores, dashboard, historial] = await Promise.all([
    api('/api/productos'), api('/api/categorias'), api('/api/proveedores'),
    api('/api/dashboard'), api('/api/historial'),
  ]);
  return {
    usuarios: [{ id: '1', nombre: 'Admin', correo: 'admin@stockcloud.mx' }],
    categorias,
    proveedores,
    productos,
    movimientos: (dashboard.actividadReciente || []).map((m) => ({
      id: m.id, nombre_producto: m.nombre, tipo: m.tipo,
      cantidad: m.cantidad, fecha: m.fecha, usuario: 'Admin',
    })),
    eventos_inventario: historial,
  };
}

export async function registrarMovimiento(body) {
  try {
    const r = await api('/api/movimientos', { method: 'POST', body: JSON.stringify(body) });
    return { ok: true, alertaGenerada: r.alertaGenerada };
  } catch (e) {
    return { error: e.message };
  }
}
