import React from 'react';

export default function AlertasBadge({ existencias, stockMinimo }) {
  const esBajo = Number(existencias) <= Number(stockMinimo);

  if (esBajo) {
    return (
      <span className="badge badge-danger">
        ● Stock Bajo ({existencias} / mín. {stockMinimo})
      </span>
    );
  }

  return (
    <span className="badge badge-success">
      ● Disponible ({existencias})
    </span>
  );
}
