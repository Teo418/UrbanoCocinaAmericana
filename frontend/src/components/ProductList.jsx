import { useCart } from './Cart.jsx';
import Button from './Button.jsx';
import { formatPrice, safeImageUrl } from '../utils/format.js';

export default function ProductList({ products }) {
  const cart = useCart();
  return (
    <ul className="product-list">
      {products.map((product) => {
        const image = safeImageUrl(product.urlImagen);
        return (
          <li key={product.id} className="product">
            {image && (
              <img
                src={image}
                alt={product.nombre}
                loading="lazy"
                width="480"
                height="360"
              />
            )}
            <div className="product__heading">
              <h3>{product.nombre}</h3>
              <span>{formatPrice(product.precio / 100)}</span>
            </div>
            {product.descripcion && <p>{product.descripcion}</p>}
            {product.disponible === false && (
              <span className="availability">No disponible por el momento</span>
            )}
            <Button
              disabled={!product.disponible}
              onClick={() => cart.add(product)}
            >
              Agregar al carrito
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
