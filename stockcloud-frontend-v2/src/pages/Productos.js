import React, { useState } from 'react';
import AlertasBadge from '../components/AlertasBadge';

export default function Productos({ db, onAddProducto, onUpdateProducto, onDeleteProducto }) {
  const [busqueda, setBusqueda] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState({
    nombre: '',
    categoria: 'Accesorios',
    proveedor: 'TechSupplier',
    precio: '',
    existencias: '',
    stock_minimo: 5
  });

  const filtrados = db.productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.categoria.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.proveedor.toLowerCase().includes(busqueda.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nombre) return;

    const payload = {
      ...form,
      precio: Number(form.precio),
      existencias: Number(form.existencias),
      stock_minimo: Number(form.stock_minimo)
    };

    if (editandoId) {
      onUpdateProducto(editandoId, payload);
      setEditandoId(null);
    } else {
      onAddProducto(payload);
    }

    setForm({ nombre: '', categoria: 'Accesorios', proveedor: 'TechSupplier', precio: '', existencias: '', stock_minimo: 5 });
  };

  const iniciarEdicion = (prod) => {
    setEditandoId(prod.id);
    setForm({
      nombre: prod.nombre,
      categoria: prod.categoria,
      proveedor: prod.proveedor,
      precio: prod.precio,
      existencias: prod.existencias,
      stock_minimo: prod.stock_minimo
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Catálogo de Productos</h1>
      </div>

      <div className="card" style={{ marginBottom: '22px' }}>
        <h4 style={{ marginBottom: '12px' }}>
          {editandoId ? `Editando Producto #${editandoId}` : '+ Registrar Nuevo Producto'}
        </h4>
        <form onSubmit={handleSubmit} className="toolbar" style={{ flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: 2, minWidth: '180px' }}
            placeholder="Nombre del producto"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            required
          />
          <select
            className="select"
            style={{ flex: 1, minWidth: '140px' }}
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
          >
            {db.categorias.map((c) => (
              <option key={c.id} value={c.nombre}>{c.nombre}</option>
            ))}
          </select>
          <select
            className="select"
            style={{ flex: 1, minWidth: '140px' }}
            value={form.proveedor}
            onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
          >
            {db.proveedores.map((pr) => (
              <option key={pr.id} value={pr.nombre}>{pr.nombre}</option>
            ))}
          </select>
          <input
            type="number"
            className="input"
            style={{ width: '120px' }}
            placeholder="Precio $"
            value={form.precio}
            onChange={(e) => setForm({ ...form, precio: e.target.value })}
            required
          />
          <input
            type="number"
            className="input"
            style={{ width: '120px' }}
            placeholder="Existencias"
            value={form.existencias}
            onChange={(e) => setForm({ ...form, existencias: e.target.value })}
            required
          />
          <input
            type="number"
            className="input"
            style={{ width: '120px' }}
            placeholder="Stock mín."
            value={form.stock_minimo}
            onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })}
            required
          />
          <button type="submit" className="btn btn-primary">
            {editandoId ? 'Actualizar' : '+ Guardar'}
          </button>
          {editandoId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditandoId(null);
                setForm({ nombre: '', categoria: 'Accesorios', proveedor: 'TechSupplier', precio: '', existencias: '', stock_minimo: 5 });
              }}
            >
              Cancelar
            </button>
          )}
        </form>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input"
            placeholder="🔍 Buscar producto por nombre, categoría o proveedor..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Proveedor</th>
              <th>Precio</th>
              <th>Existencias</th>
              <th>Stock Mínimo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td><strong>{p.nombre}</strong></td>
                <td>{p.categoria}</td>
                <td>{p.proveedor}</td>
                <td>${Number(p.precio).toFixed(2)}</td>
                <td>{p.existencias}</td>
                <td>{p.stock_minimo}</td>
                <td>
                  <AlertasBadge existencias={p.existencias} stockMinimo={p.stock_minimo} />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => iniciarEdicion(p)}>
                      ✏️ Editar
                    </button>
                    <button className="btn btn-secondary" style={{ padding: '6px 10px', color: '#dc2626' }} onClick={() => onDeleteProducto(p.id)}>
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
