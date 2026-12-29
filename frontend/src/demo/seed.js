import { toDateInput } from '../utils/dates.js';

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

const categorias = ['Burgers', 'BBQ', 'Para compartir', 'Bebidas'];

// [nombre, descripción, precio en centavos, idCategoria, destacado, imagen]
const productos = [
  ['Burger clásica', 'Carne, cheddar, lechuga, tomate y cebolla.', 1150000, 1, true, 'burger'],
  ['Burger doble cheddar', 'Doble carne, doble cheddar y salsa de la casa.', 1390000, 1, true, 'burger-detalle'],
  ['Burger veggie', 'Medallón vegetal, queso, rúcula y tomate.', 1090000, 1, false, null],
  ['Carne ahumada', 'Cocción lenta, salsa BBQ y papas.', 1890000, 2, true, 'parrilla'],
  ['Costillas BBQ', 'Costillas de cerdo glaseadas con ensalada coleslaw.', 1990000, 2, false, null],
  ['Papas con cheddar y panceta', 'Porción abundante para compartir.', 790000, 3, true, null],
  ['Aros de cebolla', 'Crocantes, con salsa BBQ.', 650000, 3, false, null],
  ['Limonada', 'Con menta y jengibre.', 350000, 4, false, null],
  ['Gaseosa', 'Lata de 354 ml.', 280000, 4, false, null],
];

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
      eventos: 2,
      fotos: 0,
    },
    usuarios: [
      { id: 1, nombre: 'Administración', telefono: '-', email: DEMO_ADMIN.email, rol: 'admin' },
      { id: 2, nombre: 'Cliente de ejemplo', telefono: '-', email: 'cliente@urbano.demo', rol: 'cliente' },
    ],
    categorias: categorias.map((nombre, index) => ({ id: index + 1, nombre })),
    productos: productos.map(
      ([nombre, descripcion, precio, idCategoria, destacado, imagen], index) => ({
        id: index + 1,
        nombre,
        descripcion,
        precio,
        idCategoria,
        disponible: true,
        destacado,
        imagen,
      }),
    ),
    pedidos: [
      {
        id: 1,
        idCliente: 2,
        fechaHora: new Date().toISOString(),
        tipoEntrega: 'retiro',
        direccion: '',
        costoEntrega: 0,
        total: 3090000,
        estado: 'pendiente',
        items: [
          { id: 1, idPedido: 1, idProducto: 1, nombre: 'Burger clásica', precio: 1150000, cantidad: 2, subtotal: 2300000 },
          { id: 2, idPedido: 1, idProducto: 6, nombre: 'Papas con cheddar y panceta', precio: 790000, cantidad: 1, subtotal: 790000 },
        ],
      },
    ],
    reservas: [
      { id: 1, fecha: daysFromNow(3), hora: '21:00', cantidadPersonas: 4, estado: 'pendiente', idCliente: 2 },
    ],
    eventos: [
      { id: 1, nombre: 'Noche de BBQ', fecha: daysFromNow(10), descripcion: 'Evento de ejemplo: ahumados y música en vivo.', estado: 'publicado' },
      { id: 2, nombre: 'Torneo de burgers', fecha: daysFromNow(24), descripcion: 'Evento de ejemplo: votá la burger del mes.', estado: 'publicado' },
    ],
    fotos: [],
    configuracion: {
      id: 1,
      nombre: 'Urbano Cocina Americana',
      direccion: 'Av. Triunvirato',
      horarios: 'Lunes a domingos · 12:00 a 00:00',
      contacto: '',
      costoDelivery: 200000,
      cobertura: 'Hasta 3 km del local (dato de ejemplo)',
    },
  };
}
