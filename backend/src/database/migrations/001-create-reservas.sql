CREATE TABLE reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT CHECK (id BETWEEN 1 AND 9007199254740991),
    fecha TEXT NOT NULL CHECK (
        length(fecha) = 10
        AND fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
        AND date(fecha, '+0 days') IS NOT NULL
        AND date(fecha, '+0 days') = fecha
    ),
    hora TEXT NOT NULL CHECK (
        length(hora) = 5
        AND hora GLOB '[0-2][0-9]:[0-5][0-9]'
        AND hora BETWEEN '00:00' AND '23:59'
    ),
    cantidadPersonas INTEGER NOT NULL CHECK (cantidadPersonas BETWEEN 1 AND 9007199254740991),
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
    idCliente INTEGER NOT NULL CHECK (idCliente BETWEEN 1 AND 9007199254740991)
) STRICT;
