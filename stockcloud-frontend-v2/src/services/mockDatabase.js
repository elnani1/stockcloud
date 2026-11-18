// Base de datos interactiva en el navegador (localStorage)
// Simula las 5 tablas relacionales (usuarios, categorias, proveedores, productos, movimientos)
// y la colección no relacional (eventos_inventario) sin requerir backend ni conexiones externas.

const STORAGE_KEY = 'stockcloud_interactive_db_v2';

export const INITIAL_DATA = {
  usuarios: [
    { id: 1, nombre: 'Jesús Daniel Osuna Luna', correo: 'jesus.osuna@stockcloud.com', pass: '123456' },
    { id: 2, nombre: 'Daniel Omar Almada Serrano', correo: 'daniel.almada@stockcloud.com', pass: '123456' },
    { id: 3, nombre: 'Gidel Zabdiel Jimenez Cervantes', correo: 'gidel.jimenez@stockcloud.com', pass: '123456' }
  ],
  categorias: [
    { id: 1, nombre: 'Laptops', descripcion: 'Equipos portátiles de cómputo' },
    { id: 2, nombre: 'Accesorios', descripcion: 'Periféricos USB, teclados y ratones' },
    { id: 3, nombre: 'Monitor', descripcion: 'Monitores y pantallas LED/IPS' }
  ],
  proveedores: [
    { id: 1, nombre: 'TechSupplier', telefono: '644-120-3344', correo: 'ventas@techsupplier.mx', estado: 'Active' },
    { id: 2, nombre: 'InnovaTech', telefono: '644-988-1122', correo: 'contacto@innovatech.com', estado: 'Active' },
    { id: 3, nombre: 'ElectroMax', telefono: '662-445-7789', correo: 'pedidos@electromax.mx', estado: 'Active' }
  ],
  productos: [
    { id: 11, nombre: 'Laptop Pro 15"', categoria_id: 1, categoria: 'Laptops', proveedor_id: 1, proveedor: 'TechSupplier', precio: 18500, existencias: 15, stock_minimo: 5 },
    { id: 12, nombre: 'Ultrabook Air 14"', categoria_id: 1, categoria: 'Laptops', proveedor_id: 1, proveedor: 'TechSupplier', precio: 15200, existencias: 5, stock_minimo: 3 },
    { id: 14, nombre: 'Mouse Inalámbrico', categoria_id: 2, categoria: 'Accesorios', proveedor_id: 2, proveedor: 'InnovaTech', precio: 350, existencias: 5, stock_minimo: 3 },
    { id: 15, nombre: 'Teclado USB', categoria_id: 2, categoria: 'Accesorios', proveedor_id: 2, proveedor: 'InnovaTech', precio: 420, existencias: 3, stock_minimo: 5 },
    { id: 16, nombre: 'Monitor LED 24"', categoria_id: 3, categoria: 'Monitor', proveedor_id: 2, proveedor: 'InnovaTech', precio: 2900, existencias: 3, stock_minimo: 3 },
    { id: 17, nombre: 'Hub USB-C Multipuerto', categoria_id: 2, categoria: 'Accesorios', proveedor_id: 3, proveedor: 'ElectroMax', precio: 680, existencias: 12, stock_minimo: 2 }
  ],
  movimientos: [
    { id: 1, producto_id: 15, nombre_producto: 'Teclado USB', tipo: 'salida', cantidad: 2, fecha: '2026-10-28T15:30:00Z', usuario: 'Jesús Daniel Osuna Luna' },
    { id: 2, producto_id: 11, nombre_producto: 'Laptop Pro 15"', tipo: 'entrada', cantidad: 5, fecha: '2026-10-28T10:30:00Z', usuario: 'Daniel Omar Almada Serrano' },
    { id: 3, producto_id: 16, nombre_producto: 'Monitor LED 24"', tipo: 'salida', cantidad: 1, fecha: '2026-10-28T09:15:00Z', usuario: 'Gidel Zabdiel Jimenez Cervantes' }
  ],
  eventos_inventario: [
    {
      _id: '671fa98001',
      tipo: 'stock_bajo',
      producto_id: 15,
      nombre_producto: 'Teclado USB',
      existencias: 3,
      stock_minimo: 5,
      fecha: '2026-10-28T15:30:00Z',
      detalle: 'Las existencias están por debajo del mínimo',
      usuario: 'Jesús Daniel Osuna Luna'
    },
    {
      _id: '671fa98002',
      tipo: 'stock_bajo',
      producto_id: 16,
      nombre_producto: 'Monitor LED 24"',
      existencias: 3,
      stock_minimo: 3,
      fecha: '2026-10-28T09:15:00Z',
      detalle: 'Las existencias alcanzaron el límite de stock mínimo',
      usuario: 'Gidel Zabdiel Jimenez Cervantes'
    },
    {
      _id: '671fa98003',
      tipo: 'movimiento_entrada',
      producto_id: 11,
      nombre_producto: 'Laptop Pro 15"',
      existencias: 15,
      stock_minimo: 5,
      fecha: '2026-10-28T10:30:00Z',
      detalle: 'Entrada de 5 unidades registrada en almacén',
      usuario: 'Daniel Omar Almada Serrano'
    }
  ]
};

export const loadState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error(e);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
  return INITIAL_DATA;
};

export const saveState = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error(e);
  }
};

export const resetState = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
  return INITIAL_DATA;
};
