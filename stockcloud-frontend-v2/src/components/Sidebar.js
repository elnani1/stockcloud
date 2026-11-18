import React from 'react';

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Panel Principal', icon: '📊' },
  { id: 'productos', label: 'Catálogo Productos', icon: '📦' },
  { id: 'proveedores', label: 'Proveedores', icon: '🚚' },
  { id: 'movimientos', label: 'Movimientos', icon: '🔄' },
  { id: 'inventario', label: 'Consulta Inventario', icon: '📋' },
  { id: 'historial', label: 'Historial y Alertas', icon: '🔔' }
];

export default function Sidebar({ currentScreen, setCurrentScreen, alertasCount, onLogout }) {
  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-brand">
          <span>☁️⚙️</span>
          <span>StockCloud</span>
        </div>

        <ul className="sidebar-nav">
          {MENU_ITEMS.map((item) => (
            <li
              key={item.id}
              className={`sidebar-item ${currentScreen === item.id ? 'active' : ''}`}
              onClick={() => setCurrentScreen(item.id)}
            >
              <span>{item.icon} {item.label}</span>
              {item.id === 'historial' && alertasCount > 0 && (
                <span className="badge badge-danger">{alertasCount}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-logout" onClick={onLogout}>
        <span>🚪</span>
        <span>Cerrar sesión</span>
      </div>
    </aside>
  );
}
