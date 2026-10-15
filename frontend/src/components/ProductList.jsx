import { formatPrice, safeImageUrl } from '../utils/format.js';

export default function ProductList({ products }) {
  return <ul className="product-list">{products.map((product) => {
    const image = safeImageUrl(product.urlImagen);
    return <li key={product.id} className="product">
      {image && <img src={image} alt={product.nombre} loading="lazy" width="480" height="360" />}
      <div className="product__heading"><h3>{product.nombre}</h3><span>{formatPrice(product.precio)}</span></div>
      {product.descripcion && <p>{product.descripcion}</p>}
      {product.disponible === false && <span className="availability">No disponible por el momento</span>}
    </li>;
  })}</ul>;
}
