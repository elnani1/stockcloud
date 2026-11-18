import React from 'react';
import AlertasBadge from '../components/AlertasBadge';

export default function Dashboard({ db, onNavigate }) {
  const productosBajoStock = db.productos.filter((p) => p.existencias <= p.stock_minimo);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard / Panel Principal</h1>
        <button className="btn btn-primary" onClick={() => onNavigate('movimientos')}>
          + Registrar Movimiento Rápido
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card highlight" onClick={() => onNavigate('productos')} style={{ cursor: 'pointer' }}>
          <div className="kpi-label">Total de Productos</div>
          <div className="kpi-value">{db.productos.length}</div>
          <small>Ver catálogo completo →</small>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('proveedores')} style={{ cursor: 'pointer' }}>
          <div className="kpi-label">Proveedores Activos</div>
          <div className="kpi-value">{db.proveedores.length}</div>
          <small>Ver proveedores →</small>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('movimientos')} style={{ cursor: 'pointer' }}>
          <div className="kpi-label">Movimientos Registrados</div>
          <div className="kpi-value">{db.movimientos.length}</div>
          <small>Entradas y salidas →</small>
        </div>

        <div className="kpi-card" onClick={() => onNavigate('historial')} style={{ cursor: 'pointer' }}>
          <div className="kpi-label">Productos con Stock Bajo</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>{productosBajoStock.length}</div>
          <small>Ver alertas generadas →</small>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Recent Activity (Actividad Reciente)</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Tipo de Actividad</th>
              <th>Detalle</th>
              <th>Estado de Stock</th>
              <th>Usuario</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {db.eventos_inventario.slice(0, 7).map((ev) => (
              <tr key={ev._id}>
                <td><strong>{ev.nombre_producto}</strong></td>
                <td>
                  <span className={`badge ${ev.tipo === 'stock_bajo' ? 'badge-danger' : 'badge-success'}`}>
                    {ev.tipo}
                  </span>
                </td>
                <td>{ev.detalle}</td>
                <td>
                  <AlertasBadge existencias={ev.existencias} stockMinimo={ev.stock_minimo} />
                </td>
                <td>{ev.usuario || 'Sistema'}</td>
                <td>{new Date(ev.fecha).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
