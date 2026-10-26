class Reserva {
    constructor(id, fecha, hora, cantidadPersonas, estado, idCliente) {
        this.id = id;
        this.fecha = fecha;
        this.hora = hora;
        this.cantidadPersonas = cantidadPersonas;
        this.estado = estado;
        this.idCliente = idCliente;
    }
}

export default Reserva;