CREATE TABLE usuarios (
 id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 telefono TEXT NOT NULL, password TEXT NOT NULL, rol TEXT NOT NULL CHECK(rol IN ('cliente','admin'))
);
CREATE TABLE sesiones (token TEXT PRIMARY KEY, idUsuario INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, expira INTEGER NOT NULL);
CREATE TABLE categorias (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL UNIQUE);
CREATE TABLE productos (
 id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, descripcion TEXT NOT NULL DEFAULT '',
 precio INTEGER NOT NULL CHECK(precio>=0), idCategoria INTEGER NOT NULL REFERENCES categorias(id),
 disponible INTEGER NOT NULL DEFAULT 1, destacado INTEGER NOT NULL DEFAULT 0, imagen TEXT
);
CREATE TABLE pedidos (
 id INTEGER PRIMARY KEY AUTOINCREMENT, idCliente INTEGER NOT NULL REFERENCES usuarios(id), fechaHora TEXT NOT NULL,
 tipoEntrega TEXT NOT NULL CHECK(tipoEntrega IN ('retiro','delivery')), direccion TEXT NOT NULL,
 costoEntrega INTEGER NOT NULL, total INTEGER NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','completado','cancelado'))
);
CREATE TABLE detallesPedido (
 id INTEGER PRIMARY KEY AUTOINCREMENT, idPedido INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
 idProducto INTEGER NOT NULL REFERENCES productos(id), nombre TEXT NOT NULL, precio INTEGER NOT NULL,
 cantidad INTEGER NOT NULL CHECK(cantidad>0), subtotal INTEGER NOT NULL
);
CREATE TABLE eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, fecha TEXT NOT NULL, descripcion TEXT NOT NULL, estado TEXT NOT NULL CHECK(estado IN ('borrador','publicado','cancelado')));
CREATE TABLE fotos (id INTEGER PRIMARY KEY AUTOINCREMENT, idCliente INTEGER NOT NULL REFERENCES usuarios(id), imagen TEXT NOT NULL, descripcion TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','aprobada','rechazada')));
CREATE TABLE configuracion (id INTEGER PRIMARY KEY CHECK(id=1), nombre TEXT NOT NULL, direccion TEXT NOT NULL, horarios TEXT NOT NULL, contacto TEXT NOT NULL DEFAULT '', costoDelivery INTEGER, cobertura TEXT NOT NULL DEFAULT '');
INSERT INTO configuracion VALUES(1,'Urbano Cocina Americana','Av. Triunvirato','Lunes a domingos · 12:00 a 00:00','',NULL,'');
-- Los registros previos permanecen privados para administración hasta el reinicio explícito.
CREATE TRIGGER reserva_cliente_insert BEFORE INSERT ON reservas WHEN NOT EXISTS(SELECT 1 FROM usuarios WHERE id=NEW.idCliente) BEGIN SELECT RAISE(ABORT,'Cliente inexistente'); END;
CREATE TRIGGER reserva_cliente_update BEFORE UPDATE OF idCliente ON reservas WHEN NOT EXISTS(SELECT 1 FROM usuarios WHERE id=NEW.idCliente) BEGIN SELECT RAISE(ABORT,'Cliente inexistente'); END;

ALTER TABLE reservas ADD COLUMN vinculada INTEGER NOT NULL DEFAULT 0;
CREATE TRIGGER reserva_vincular AFTER INSERT ON reservas BEGIN UPDATE reservas SET vinculada=1 WHERE id=NEW.id; END;
