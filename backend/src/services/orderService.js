import { all, one, run, transaction } from '../repositories/siteRepository.js';
import { checkSede } from './sedeService.js';
import { fail, integer, choice, text } from '../utils/validation.js';
export function createOrder(user, body) {
  return transaction(() => {
    const type = choice(body.tipoEntrega, ['retiro', 'delivery']);
    const config = one('SELECT * FROM configuracion');
    if (
      type === 'delivery' &&
      (config.costoDelivery === null || !config.cobertura.trim())
    )
      fail('El delivery todavía no está configurado.');
    const address =
      type === 'delivery' ? text(body.direccion, 'la dirección', 500) : '';
    const sede = type === 'retiro' ? checkSede(body.sede) : '';
    if (
      !Array.isArray(body.items) ||
      !body.items.length ||
      body.items.length > 100
    )
      fail('El carrito está vacío o tiene demasiados artículos.');
    const seen = new Set();
    const items = body.items.map((item) => {
      integer(item.idProducto, 'el producto');
      integer(item.cantidad, 'la cantidad');
      if (item.cantidad > 99 || seen.has(item.idProducto))
        fail('Revisá las cantidades del carrito.');
      seen.add(item.idProducto);
      const product = one(
        'SELECT * FROM productos WHERE id=?',
        item.idProducto,
      );
      if (!product || !product.disponible || product.precio !== item.precio)
        fail(
          'Cambió el precio o la disponibilidad. Actualizá el carrito y confirmá nuevamente.',
          409,
        );
      return {
        ...product,
        cantidad: item.cantidad,
        subtotal: product.precio * item.cantidad,
      };
    });
    const fee = type === 'delivery' ? config.costoDelivery : 0;
    if (body.costoEntrega !== fee)
      fail(
        'Cambió el costo de entrega. Actualizá el carrito y confirmá nuevamente.',
        409,
      );
    const total = items.reduce((sum, x) => sum + x.subtotal, fee);
    integer(total, 'el total', 0);
    const id = Number(
      run(
        'INSERT INTO pedidos(idCliente,fechaHora,tipoEntrega,direccion,sede,costoEntrega,total) VALUES(?,?,?,?,?,?,?)',
        user.id,
        new Date().toISOString(),
        type,
        address,
        sede,
        fee,
        total,
      ).lastInsertRowid,
    );
    items.forEach((p) =>
      run(
        'INSERT INTO detallesPedido(idPedido,idProducto,nombre,precio,cantidad,subtotal) VALUES(?,?,?,?,?,?)',
        id,
        p.id,
        p.nombre,
        p.precio,
        p.cantidad,
        p.subtotal,
      ),
    );
    return getOrder(id, user);
  });
}
export function getOrder(id, user) {
  const p = one('SELECT * FROM pedidos WHERE id=?', id);
  if (!p || (user.rol !== 'admin' && p.idCliente !== user.id))
    fail('Pedido no encontrado.', 404);
  return {
    ...p,
    items: all('SELECT * FROM detallesPedido WHERE idPedido=?', p.id),
  };
}
