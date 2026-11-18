import React, { useState } from 'react';

export default function Movimientos({ db, onRegistrarMovimiento }) {
  const [productoId, setProductoId] = useState(db.productos[0]?.id || '');
  const [tipo, setTipo] = useState('salida');
  const [cantidad, setCantidad] = useState(1);
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [detalle, setDetalle] = useState('');
  const [mensaje, setMensaje] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onRegistrarMovimiento({
      producto_id: Number(productoId),
      tipo,
      cantidad: Number(cantidad),
      fecha,
      detalle
    });

    if (res.error) {
      setMensaje({ tipo: 'error', texto: res.error });
    } else {
      setMensaje({
        tipo: 'ok',
        texto: `Movimiento registrado correctamente. ${
          res.alertaGenerada
            ? '⚠️ ¡Las existencias quedaron por debajo del stock mínimo y se generó una alerta!'
            : 'Existencias actualizadas.'
        }`
      });
      setCantidad(1);
      setDetalle('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Registro de Movimientos</h1>
      </div>

      <div className="card" style={{ maxWidth: '640px', margin: '0 auto 24px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Producto *</label>
            <select
              className="select"
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
              required
            >
              {db.productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} (Existencias actuales: {p.existencias} | Mínimo: {p.stock_minimo})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Tipo de Movimiento *</label>
            <div style={{ display: 'flex', gap: '24px', marginTop: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="tipo"
                  value="entrada"
                  checked={tipo === 'entrada'}
                  onChange={() => setTipo('entrada')}
                />
                Entrada de mercancía (+)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="tipo"
                  value="salida"
                  checked={tipo === 'salida'}
                  onChange={() => setTipo('salida')}
                />
                Salida de mercancía (-)
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Cantidad *</label>
            <input
              type="number"
              min="1"
              className="input"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Fecha</label>
            <input
              type="date"
              className="input"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Observaciones / Detalle del evento</label>
            <textarea
              rows="3"
              className="textarea"
              placeholder="Ej. Venta de mostrador o reposición de proveedor..."
              value={detalle}
              onChange={(e) => setDetalle(e.target.value)}
            />
          </div>

          {mensaje && (
            <div
              style={{
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '14px',
                background: mensaje.tipo === 'error' ? '#fee2e2' : '#dcfce7',
                color: mensaje.tipo === 'error' ? '#b91c1c' : '#15803d',
                fontWeight: 600
              }}
            >
              {mensaje.texto}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="reset" className="btn btn-secondary" onClick={() => setDetalle('')}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Guardar Movimiento
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h4 style={{ marginBottom: '12px' }}>Últimos movimientos registrados</h4>
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>Usuario</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {db.movimientos.map((m) => (
              <tr key={m.id}>
                <td>#{m.id}</td>
                <td><strong>{m.nombre_producto}</strong></td>
                <td>
                  <span className={`badge ${m.tipo === 'entrada' ? 'badge-success' : 'badge-warning'}`}>
                    {m.tipo.toUpperCase()}
                  </span>
                </td>
                <td>{m.cantidad}</td>
                <td>{m.usuario}</td>
                <td>{new Date(m.fecha).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
