import { toDateInput } from '../utils/dates.js';
import { business } from '../utils/content.js';
import { carta } from './carta.js';

// Cuenta pública de prueba: solo existe en la demo y no da acceso a nada real.
export const DEMO_ADMIN = {
  email: 'admin@urbano.demo',
  password: 'urbano-demo',
};

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateInput(date);
}

const categorias = Object.keys(carta);
const productos = categorias.flatMap((categoria, index) =>
  carta[categoria].map(
    ([nombre, descripcion, precio, imagen = null, destacado = false]) => ({
      nombre,
      descripcion,
      precio: precio * 100,
      idCategoria: index + 1,
      disponible: true,
      destacado,
      imagen,
    }),
  ),
).map((producto, index) => ({ id: index + 1, ...producto }));

// Renglones del pedido de ejemplo: [producto, cantidad]
const pedido = [
  ['Texas Barbecue Ribs', 1],
  ['Golden Rings', 2],
].map(([nombre, cantidad], index) => {
  const { id, precio } = productos.find((p) => p.nombre === nombre);
  return {
    id: index + 1,
    idPedido: 1,
    idProducto: id,
    nombre,
    precio,
    cantidad,
    subtotal: precio * cantidad,
  };
});

export function createSeed() {
  return {
    sesion: null,
    seq: {
      usuarios: 2,
      categorias: categorias.length,
      productos: productos.length,
      pedidos: 1,
      detalles: 2,
      reservas: 1,
      sedes: business.sedes.length,
      eventos: 0,
      fotos: 0,
    },
    usuarios: [
      { id: 1, nombre: 'Administrador', telefono: '-', email: DEMO_ADMIN.email, rol: 'admin' },
      { id: 2, nombre: 'Cliente de ejemplo', telefono: '-', email: 'cliente@urbano.demo', rol: 'cliente' },
    ],
    categorias: categorias.map((nombre, index) => ({ id: index + 1, nombre })),
    productos: productos.map((producto) => ({ ...producto })),
    pedidos: [
      {
        id: 1,
        idCliente: 2,
        fechaHora: new Date().toISOString(),
        tipoEntrega: 'retiro',
        direccion: '',
        sede: 'Villa Urquiza',
        costoEntrega: 0,
        total: pedido.reduce((sum, item) => sum + item.subtotal, 0),
        estado: 'pendiente',
        items: pedido.map((item) => ({ ...item })),
      },
    ],
    reservas: [
      { id: 1, fecha: daysFromNow(3), hora: '21:00', cantidadPersonas: 4, estado: 'pendiente', idCliente: 2, sede: 'Palermo' },
    ],
    sedes: business.sedes.map((sede) => ({ ...sede })),
    eventos: [],
    fotos: [],
    configuracion: {
      id: 1,
      nombre: 'Urbano Cocina Americana',
      horarios: 'Lunes a domingos · 12:00 a 00:00',
      contacto: '',
      // De la carta impresa del local.
      happyHour: 'Todos los días hasta las 23:00: Aperol Spritz, Gin Tonic, Tinto de Verano, Campari Orange y Vermut Rosso.',
      costoDelivery: 200000,
      cobertura: 'Hasta 3 km de cada sede (dato de ejemplo)',
    },
  };
}
