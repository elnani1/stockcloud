import React, { useState } from 'react';

export default function Historial({ db }) {
  const [tab, setTab] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  const eventos = db.eventos_inventario.filter((e) => {
    const coincideTab = tab === 'alertas' ? e.tipo === 'stock_bajo' : true;
    const coincideTexto =
      e.nombre_producto.toLowerCase().includes(busqueda.toLowerCase()) ||
      e.detalle.toLowerCase().includes(busqueda.toLowerCase());
    return coincideTab && coincideTexto;
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Historial y Alertas</h1>
      </div>

      <div className="card">
        <div className="toolbar" style={{ flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: 1, minWidth: '220px' }}
            placeholder="Filtrar eventos por producto o detalle..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button
            className={`btn ${tab === 'todos' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('todos')}
          >
            📋 Todos ({db.eventos_inventario.length})
          </button>
          <button
            className={`btn ${tab === 'alertas' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('alertas')}
          >
            Solo Alertas Stock Bajo
          </button>
          <button
            className={`btn ${tab === 'json' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('json')}
          >
            {'{ }'} Ver Documentos JSON
          </button>
        </div>

        {tab === 'json' ? (
          <pre
            style={{
              background: '#0f172a',
              color: '#38bdf8',
              padding: '18px',
              borderRadius: '10px',
              overflowX: 'auto',
              fontSize: '0.88rem'
            }}
          >
            {JSON.stringify(db.eventos_inventario, null, 2)}
          </pre>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Estado</th>
                <th>Producto</th>
                <th>Tipo de Actividad</th>
                <th>Detalle</th>
                <th>Existencias / Mín.</th>
                <th>Usuario</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {eventos.map((ev) => {
                const esAlerta = ev.tipo === 'stock_bajo';
                return (
                  <tr key={ev._id}>
                    <td>{esAlerta ? '⚠️' : '✅'}</td>
                    <td><strong>{ev.nombre_producto}</strong> (ID: {ev.producto_id})</td>
                    <td>
                      <span className={`badge ${esAlerta ? 'badge-warning' : 'badge-success'}`}>
                        {esAlerta ? '▲ Warning / stock_bajo' : ev.tipo}
                      </span>
                    </td>
                    <td>{ev.detalle}</td>
                    <td>{ev.existencias} / {ev.stock_minimo}</td>
                    <td>{ev.usuario || 'Sistema'}</td>
                    <td>{new Date(ev.fecha).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
