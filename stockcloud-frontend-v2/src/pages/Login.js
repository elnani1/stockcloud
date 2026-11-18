import React, { useState } from 'react';

export default function Login({ usuarios, onLogin }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const encontrado = usuarios.find(
      (u) =>
        u.correo.toLowerCase() === correo.trim().toLowerCase() &&
        u.pass === password
    );

    if (!encontrado) {
      setError('Correo o contraseña incorrectos.');
      return;
    }

    onLogin(encontrado);
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-left">
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>☁️⚙️ 📋</div>
          <h2>StockCloud</h2>
          <p style={{ marginTop: '10px', opacity: 0.9, lineHeight: 1.5 }}>
            Sistema web responsivo para gestión de inventario, control de entradas/salidas y monitoreo de alertas de stock bajo.
          </p>
        </div>

        <div className="login-right">
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>☁️⚙️</div>
          <h3 style={{ marginBottom: '6px' }}>1. Iniciar Sesión</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
            Ingresa tus credenciales para acceder al sistema
          </p>

          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="stockcloud_email"
                className="input"
                placeholder="correo@stockcloud.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                autoComplete="off"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="stockcloud_password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            {error && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  background: '#fee2e2',
                  color: '#b91c1c',
                  fontSize: '0.88rem',
                  fontWeight: 600
                }}
              >
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              Iniciar sesión
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}