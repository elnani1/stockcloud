import React from 'react';

export default function Navbar({ usuario, alertasCount, onGoAlerts, onResetDemo }) {
  return (
    <header className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <input
          type="text"
          className="navbar-search"
          placeholder="🔍 Panel interactivo StockCloud..."
          readOnly
        />
        <button className="btn btn-secondary" onClick={onResetDemo} title="Restaurar datos de prueba originales">
          ↺ Restaurar Datos Demo
        </button>
      </div>

      <div className="navbar-user">
        <button className="btn btn-secondary" onClick={onGoAlerts}>
          🔔 Alertas Stock Bajo: <strong style={{ color: '#dc2626' }}>{alertasCount}</strong>
        </button>
        <div>
          <strong>{usuario?.nombre || 'Administrador'}</strong>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{usuario?.correo}</div>
        </div>
      </div>
    </header>
  );
}
