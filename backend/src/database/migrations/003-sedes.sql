CREATE TABLE sedes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL UNIQUE, direccion TEXT NOT NULL);
-- Si administración ya había cargado una dirección propia, se conserva.
INSERT INTO sedes(nombre,direccion) SELECT 'Villa Urquiza', CASE direccion WHEN 'Av. Triunvirato' THEN 'Av. Triunvirato 5700' ELSE direccion END FROM configuracion;
INSERT INTO sedes(nombre,direccion) VALUES('Palermo','José A. Cabrera 5502'),('Belgrano','Montañeses 2298');
ALTER TABLE configuracion DROP COLUMN direccion;
ALTER TABLE configuracion ADD COLUMN happyHour TEXT NOT NULL DEFAULT '';
UPDATE configuracion SET happyHour='Todos los días hasta las 23:00: Aperol Spritz, Gin Tonic, Tinto de Verano, Campari Orange y Vermut Rosso.';
-- Copia del nombre: el historial no cambia si la sede se renombra o se elimina.
ALTER TABLE reservas ADD COLUMN sede TEXT NOT NULL DEFAULT '';
ALTER TABLE pedidos ADD COLUMN sede TEXT NOT NULL DEFAULT '';
