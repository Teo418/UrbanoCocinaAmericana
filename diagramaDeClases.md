classDiagram
    %% Clases principales
    class Usuario {
        +int id
        +String email
        +String password
        +String rol
        +login() boolean
        +logout() void
    }

    class Cliente {
        +String nombre
        +String telefono
        +String direccion
        +registrar() boolean
    }

    class Reserva {
        +int id
        +Date fecha
        +Time hora
        +int cantidadPersonas
        +String sede
        +String estado
        +crearReserva() void
        +cambiarEstado(String nuevoEstado) void
    }

    class Pedido {
        +int id
        +DateTime fechaHora
        +float total
        +String estado
        +String tipoEntrega
        +String sede
        +calcularTotal() float
        +actualizarEstado(String nuevoEstado) void
    }

    class DetallePedido {
        +int id
        +int cantidad
        +float subtotal
        +calcularSubtotal() float
    }

    class Producto {
        +int id
        +String nombre
        +String descripcion
        +float precio
        +String categoria
        +boolean disponible
        +actualizarPrecio(float nuevoPrecio) void
        +modificarDisponibilidad(boolean estado) void
    }

    class Evento {
        +int id
        +String nombre
        +Date fecha
        +String descripcion
        +publicarEvento() void
        +cancelarEvento() void
    }

    class FotoGaleria {
        +int id
        +String urlImagen
        +Date fechaSubida
        +String estadoAprobacion
        +aprobarFoto() void
        +rechazarFoto() void
    }

    %% Relaciones (Herencia, Asociaciones y Composiciones)
    Usuario <|-- Cliente : hereda
    Cliente "1" -- "*" Reserva : realiza
    Cliente "1" -- "*" Pedido : hace
    Cliente "1" -- "*" FotoGaleria : sube
    Pedido "1" *-- "1..*" DetallePedido : contiene
    DetallePedido "*" -- "1" Producto : refiere a