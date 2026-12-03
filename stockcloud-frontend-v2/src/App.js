import React, { useState, useEffect } from 'react';
import { api, logout, cargarDatos, registrarMovimiento } from './services/api';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Productos from './pages/Productos';
import Proveedores from './pages/Proveedores';
import Movimientos from './pages/Movimientos';
import Inventario from './pages/Inventario';
import Historial from './pages/Historial';

export default function App() {
  const [db, setDb] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        await api('/api/dashboard');
        const datos = await cargarDatos();
        setDb(datos);
        setUsuario(datos.usuarios[0]);
      } catch {
        setUsuario(null);
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  async function recargar() {
    const datos = await cargarDatos();
    setDb(datos);
  }

  async function handleLogin(usuario) {
    setUsuario(usuario);
    await recargar();
  }

  async function handleLogout() {
    await logout();
    setUsuario(null);
    setDb(null);
  }

  if (cargando) return <div className="page-container"><p>Cargando StockCloud…</p></div>;

  if (!usuario || !db) return <Login onLogin={handleLogin} />;

  const alertasCount = db.eventos_inventario.filter((e) => e.tipo === 'stock_bajo' && !e.resuelta).length;

  function idsDeProducto(p) {
    const cat = db.categorias.find((c) => c.nombre === p.categoria) || db.categorias[0];
    const prov = db.proveedores.find((pr) => pr.nombre === p.proveedor) || db.proveedores[0];
    return {
      nombre: p.nombre,
      categoria_id: Number(cat?.id),
      proveedor_id: Number(prov?.id),
      precio: Number(p.precio),
      existencias: Number(p.existencias),
      stock_minimo: Number(p.stock_minimo),
    };
  }

  async function handleAddProducto(nuevo) {
    await api('/api/productos', { method: 'POST', body: JSON.stringify(idsDeProducto(nuevo)) });
    await recargar();
  }

  async function handleUpdateProducto(id, actualizado) {
    await api('/api/productos/' + Number(id), {
      method: 'PUT', body: JSON.stringify(idsDeProducto(actualizado)),
    });
    await recargar();
  }

  async function handleDeleteProducto(id) {
    await api('/api/productos/' + Number(id), { method: 'DELETE' });
    await recargar();
  }

  async function handleAddProveedor(nuevo) {
    await api('/api/proveedores', { method: 'POST', body: JSON.stringify(nuevo) });
    await recargar();
  }

  async function handleUpdateProveedor(id, actualizado) {
    await api('/api/proveedores/' + Number(id), { method: 'PUT', body: JSON.stringify(actualizado) });
    await recargar();
  }

  async function handleDeleteProveedor(id) {
    await api('/api/proveedores/' + Number(id), { method: 'DELETE' });
    await recargar();
  }

  async function handleRegistrarMovimiento(datos) {
    const res = await registrarMovimiento(datos);
    if (res.ok) await recargar();
    return res;
  }

  return (
    <div className="app-layout">
      <Sidebar currentScreen={currentScreen} setCurrentScreen={setCurrentScreen}
        alertasCount={alertasCount} onLogout={handleLogout} />
      <div className="main-wrapper">
        <Navbar usuario={usuario} alertasCount={alertasCount}
          onGoAlerts={() => setCurrentScreen('historial')} onResetDemo={recargar} />
        <main className="page-container">
          {currentScreen === 'dashboard' && <Dashboard db={db} onNavigate={(screen) => setCurrentScreen(screen)} />}
          {currentScreen === 'productos' && (
            <Productos db={db} onAddProducto={handleAddProducto}
              onUpdateProducto={handleUpdateProducto} onDeleteProducto={handleDeleteProducto} />
          )}
          {currentScreen === 'proveedores' && (
            <Proveedores db={db} onAddProveedor={handleAddProveedor}
              onUpdateProveedor={handleUpdateProveedor} onDeleteProveedor={handleDeleteProveedor} />
          )}
          {currentScreen === 'movimientos' && (
            <Movimientos db={db} onRegistrarMovimiento={handleRegistrarMovimiento} />
          )}
          {currentScreen === 'inventario' && <Inventario db={db} />}
          {currentScreen === 'historial' && <Historial db={db} />}
        </main>
      </div>
    </div>
  );
}
