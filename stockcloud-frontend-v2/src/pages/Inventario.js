import React, { useState } from 'react';
import AlertasBadge from '../components/AlertasBadge';

export default function Inventario({ db }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');

  const productosFiltrados = db.productos.filter((p) => {
    const coincideTexto = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCat = categoriaFiltro === 'Todas' || p.categoria === categoriaFiltro;
    return coincideTexto && coincideCat;
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Consulta de Inventario</h1>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input"
            placeholder="Buscar producto en inventario..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <select
            className="select"
            style={{ width: '240px' }}
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
          >
            <option value="Todas">Todas las categorías</option>
            {db.categorias.map((c) => (
              <option key={c.id} value={c.nombre}>{c.nombre}</option>
            ))}
          </select>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Proveedor</th>
              <th>Existencias</th>
              <th>Min. Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.map((p) => {
              const bajo = p.existencias <= p.stock_minimo;
              const icono =
                p.categoria === 'Laptops' ? '💻' : p.categoria === 'Monitor' ? '🖥️' : '⌨️';
              return (
                <tr key={p.id}>
                  <td style={{ fontSize: '1.4rem' }}>{icono}</td>
                  <td><strong>{p.nombre}</strong></td>
                  <td>{p.categoria}</td>
                  <td>{p.proveedor}</td>
                  <td style={{ color: bajo ? '#dc2626' : '#0f172a', fontWeight: 700 }}>
                    {p.existencias}
                  </td>
                  <td>{p.stock_minimo}</td>
                  <td>
                    <AlertasBadge existencias={p.existencias} stockMinimo={p.stock_minimo} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
