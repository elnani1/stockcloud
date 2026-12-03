-- Datos semilla: mismos 6 productos del prototipo, pero en PostgreSQL real.
insert into categorias (nombre, descripcion) values
  ('Periféricos', 'Teclados y mouse'),
  ('Pantallas', 'Monitores'),
  ('Almacenamiento', 'Discos y USB')
on conflict (nombre) do nothing;

insert into proveedores (nombre, telefono, correo) values
  ('TechSur', '55 1234 5678', 'ventas@techsur.mx'),
  ('Digital Norte', '81 2222 3344', 'contacto@digitalnorte.mx'),
  ('AlmacenaPro', '33 3333 1111', 'hola@almacenapro.mx');

insert into usuarios (nombre, correo, password_hash) values
  ('Admin', 'admin@stockcloud.mx', crypt('123456', gen_salt('bf', 10)));

insert into productos (nombre, categoria_id, proveedor_id, precio, existencias, stock_minimo) values
  ('Teclado USB', 1, 1, 450, 3, 5),
  ('Mouse óptico', 1, 1, 250, 18, 5),
  ('Monitor 24"', 2, 2, 3200, 7, 3),
  ('Monitor 27"', 2, 2, 4800, 0, 2),
  ('USB 32 GB', 3, 3, 180, 42, 10),
  ('Disco SSD 512 GB', 3, 3, 950, 12, 4);

-- Verificación rápida:
-- select correo, crypt('123456', password_hash) = password_hash as ok from usuarios;
-- select * from vw_inventario;
