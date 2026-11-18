import React, { useState, useEffect } from 'react';
import { loadState, saveState, resetState } from './services/mockDatabase';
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
  const [db, setDb] = useState(() => loadState());
  const [usuario, setUsuario] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('dashboard');

  useEffect(() => {
    saveState(db);
  }, [db]);

  if (!usuario) {
    return <Login usuarios={db.usuarios} onLogin={(user) => setUsuario(user)} />;
  }

  const alertasCount = db.eventos_inventario.filter((e) => e.tipo === 'stock_bajo').length;

  const handleAddProducto = (nuevoProd) => {
    const nuevoId = db.productos.length ? Math.max(...db.productos.map((p) => p.id)) + 1 : 1;
    const prodObj = { id: nuevoId, ...nuevoProd };
    const nuevosEventos = [...db.eventos_inventario];

    if (prodObj.existencias <= prodObj.stock_minimo) {
      nuevosEventos.unshift({
        _id: 'ev_' + Date.now(),
        tipo: 'stock_bajo',
        producto_id: prodObj.id,
        nombre_producto: prodObj.nombre,
        existencias: prodObj.existencias,
        stock_minimo: prodObj.stock_minimo,
        fecha: new Date().toISOString(),
        detalle: 'Las existencias están por debajo del mínimo',
        usuario: usuario.nombre
      });
    }

    setDb({
      ...db,
      productos: [...db.productos, prodObj],
      eventos_inventario: nuevosEventos
    });
  };

  const handleUpdateProducto = (id, actualizado) => {
    setDb({
      ...db,
      productos: db.productos.map((p) => (p.id === id ? { ...p, ...actualizado } : p))
    });
  };

  const handleDeleteProducto = (id) => {
    setDb({
      ...db,
      productos: db.productos.filter((p) => p.id !== id)
    });
  };

  const handleAddProveedor = (nuevoProv) => {
    const nuevoId = db.proveedores.length ? Math.max(...db.proveedores.map((p) => p.id)) + 1 : 1;
    setDb({
      ...db,
      proveedores: [...db.proveedores, { id: nuevoId, estado: 'Active', ...nuevoProv }]
    });
  };

  const handleUpdateProveedor = (id, actualizado) => {
    setDb({
      ...db,
      proveedores: db.proveedores.map((pr) => (pr.id === id ? { ...pr, ...actualizado } : pr))
    });
  };

  const handleDeleteProveedor = (id) => {
    setDb({
      ...db,
      proveedores: db.proveedores.filter((pr) => pr.id !== id)
    });
  };

  const handleRegistrarMovimiento = ({ producto_id, tipo, cantidad, detalle }) => {
    const producto = db.productos.find((p) => p.id === producto_id);
    if (!producto) return { error: 'Producto no encontrado' };

    if (tipo === 'salida' && producto.existencias < cantidad) {
      return { error: 'No hay existencias suficientes para realizar la salida.' };
    }

    const nuevasExistencias =
      tipo === 'entrada' ? producto.existencias + cantidad : producto.existencias - cantidad;

    const productosActualizados = db.productos.map((p) =>
      p.id === producto_id ? { ...p, existencias: nuevasExistencias } : p
    );

    const nuevoMov = {
      id: db.movimientos.length + 1,
      producto_id,
      nombre_producto: producto.nombre,
      tipo,
      cantidad,
      fecha: new Date().toISOString(),
      usuario: usuario.nombre
    };

    const nuevosEventos = [
      {
        _id: 'ev_' + Date.now(),
        tipo: `movimiento_${tipo}`,
        producto_id: producto.id,
        nombre_producto: producto.nombre,
        existencias: nuevasExistencias,
        stock_minimo: producto.stock_minimo,
        fecha: new Date().toISOString(),
        detalle: detalle || `Registro de ${tipo} por ${cantidad} unidades`,
        usuario: usuario.nombre
      },
      ...db.eventos_inventario
    ];

    let alertaGenerada = false;
    if (nuevasExistencias <= producto.stock_minimo) {
      alertaGenerada = true;
      nuevosEventos.unshift({
        _id: 'alerta_' + (Date.now() + 1),
        tipo: 'stock_bajo',
        producto_id: producto.id,
        nombre_producto: producto.nombre,
        existencias: nuevasExistencias,
        stock_minimo: producto.stock_minimo,
        fecha: new Date().toISOString(),
        detalle: 'Las existencias están por debajo del mínimo',
        usuario: usuario.nombre
      });
    }

    setDb({
      ...db,
      productos: productosActualizados,
      movimientos: [nuevoMov, ...db.movimientos],
      eventos_inventario: nuevosEventos
    });

    return { ok: true, alertaGenerada };
  };

  return (
    <div className="app-layout">
      <Sidebar
        currentScreen={currentScreen}
        setCurrentScreen={setCurrentScreen}
        alertasCount={alertasCount}
        onLogout={() => setUsuario(null)}
      />

      <div className="main-wrapper">
        <Navbar
          usuario={usuario}
          alertasCount={alertasCount}
          onGoAlerts={() => setCurrentScreen('historial')}
          onResetDemo={() => setDb(resetState())}
        />

        <main className="page-container">
          {currentScreen === 'dashboard' && (
            <Dashboard db={db} onNavigate={(screen) => setCurrentScreen(screen)} />
          )}
          {currentScreen === 'productos' && (
            <Productos
              db={db}
              onAddProducto={handleAddProducto}
              onUpdateProducto={handleUpdateProducto}
              onDeleteProducto={handleDeleteProducto}
            />
          )}
          {currentScreen === 'proveedores' && (
            <Proveedores
              db={db}
              onAddProveedor={handleAddProveedor}
              onUpdateProveedor={handleUpdateProveedor}
              onDeleteProveedor={handleDeleteProveedor}
            />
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
