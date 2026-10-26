class Pedido {
    constructor(id, fechaHora, total, estado, tipoEntrega, idCliente) {
        this.id = id;
        this.fechaHora = fechaHora;
        this.total = total;
        this.estado = estado;
        this.tipoEntrega = tipoEntrega;
        this.idCliente = idCliente;
    }
}

export default Reserva;