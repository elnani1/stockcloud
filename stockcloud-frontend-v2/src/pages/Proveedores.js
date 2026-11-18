import React, { useState } from 'react';

export default function Proveedores({ db, onAddProveedor, onUpdateProveedor, onDeleteProveedor }) {
  const [busqueda, setBusqueda] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState({ nombre: '', telefono: '', correo: '' });

  const filtrados = db.proveedores.filter((pr) =>
    pr.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    pr.correo.toLowerCase().includes(busqueda.toLowerCase()) ||
    pr.telefono.toLowerCase().includes(busqueda.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nombre) return;
    if (editandoId) {
      onUpdateProveedor(editandoId, form);
      setEditandoId(null);
    } else {
      onAddProveedor(form);
    }
    setForm({ nombre: '', telefono: '', correo: '' });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Catálogo de Proveedores</h1>
      </div>

      <div className="card" style={{ marginBottom: '22px' }}>
        <h4 style={{ marginBottom: '12px' }}>
          {editandoId ? `Editando Proveedor #${editandoId}` : '+ Nuevo proveedor'}
        </h4>
        <form onSubmit={handleSubmit} className="toolbar">
          <input
            className="input"
            placeholder="Nombre de la empresa proveedora"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Teléfono"
            value={form.telefono}
            onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            required
          />
          <input
            type="email"
            className="input"
            placeholder="Correo de contacto"
            value={form.correo}
            onChange={(e) => setForm({ ...form, correo: e.target.value })}
            required
          />
          <button type="submit" className="btn btn-primary">
            {editandoId ? 'Actualizar' : '+ Nuevo proveedor'}
          </button>
          {editandoId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditandoId(null);
                setForm({ nombre: '', telefono: '', correo: '' });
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
            placeholder="🔍 Buscar proveedor por nombre, teléfono o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Proveedor</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((pr) => (
              <tr key={pr.id}>
                <td>#{pr.id}</td>
                <td><strong>{pr.nombre}</strong></td>
                <td>{pr.telefono}</td>
                <td>{pr.correo}</td>
                <td>
                  <span className="badge badge-success">~ Active</span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px' }}
                      onClick={() => {
                        setEditandoId(pr.id);
                        setForm({ nombre: pr.nombre, telefono: pr.telefono, correo: pr.correo });
                      }}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', color: '#dc2626' }}
                      onClick={() => onDeleteProveedor(pr.id)}
                    >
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
