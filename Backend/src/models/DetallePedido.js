class DetallePedido {
    constructor(id, idPedido, idProducto, cantidad, subtotal) {
        this.id = id;
        this.idPedido = idPedido;
        this.idProducto = idProducto;
        this.cantidad = cantidad;
        this.subtotal = subtotal;
    }
}

export default DetallePedido;