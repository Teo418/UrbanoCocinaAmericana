class Reserva {
    constructor(id, fecha, hora, cantidadPersonas, estado, idCliente, sede) {
        this.id = id;
        this.fecha = fecha;
        this.hora = hora;
        this.cantidadPersonas = cantidadPersonas;
        this.estado = estado;
        this.idCliente = idCliente;
        this.sede = sede;
    }
}

export default Reserva;