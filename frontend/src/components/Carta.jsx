import { useRef, useState } from 'react';
import { listProducts } from '../services/siteService.js';
import { formatPrice, safeImageUrl } from '../utils/format.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { useCart } from './Cart.jsx';
import { useErrorNotification } from './Notifications.jsx';
import Order from './Order.jsx';
import ResourceState from './ResourceState.jsx';
import Stepper from './Stepper.jsx';

const ALL = '';

function Dish({ product, feature, level, onChange }) {
  const { items } = useCart();
  const image = safeImageUrl(product.urlImagen);
  const Name = `h${level}`;
  return (
    <li
      className={`dish ${feature ? 'dish--feature' : ''} ${image ? '' : 'dish--plain'}`}
    >
      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          width={feature ? 900 : 192}
          height={feature ? 450 : 192}
        />
      )}
      <div className="dish__text">
        <Name>{product.nombre}</Name>
        {product.descripcion && <p>{product.descripcion}</p>}
      </div>
      <span className="dish__price">{formatPrice(product.precio / 100)}</span>
      {product.disponible ? (
        <Stepper
          name={product.nombre}
          quantity={items.find((item) => item.id === product.id)?.cantidad || 0}
          onChange={(cantidad) => onChange(product, cantidad)}
        />
      ) : (
        <span className="dish__soldout">No disponible</span>
      )}
    </li>
  );
}

// Muestra una categoría por vez. La portada abre en la primera para no
// alargarse; la página de la carta abre con todo (`all`).
export default function Carta({ all = false, level = 2 }) {
  const { data, loading, error, reload } = useAsyncResource(listProducts);
  useErrorNotification(error);
  const cart = useCart();
  const [selected, setSelected] = useState(all ? ALL : null);
  const [announcement, setAnnouncement] = useState('');
  const list = useRef(null);
  const Title = `h${level}`;
  const Category = `h${level + 1}`;

  const categories = [...new Set((data || []).map((p) => p.categoria))];
  const active =
    selected === ALL || categories.includes(selected)
      ? selected
      : categories[0];

  function choose(category) {
    setSelected(category);
    // Si ya había bajado por la lista, la nueva categoría empieza arriba.
    if (list.current?.getBoundingClientRect().top < 0)
      list.current.scrollIntoView?.({ block: 'start' });
  }

  function change(product, cantidad) {
    cart.setQuantity(product, cantidad);
    setAnnouncement(
      cantidad
        ? `${product.nombre}: ${cantidad} en tu pedido.`
        : `${product.nombre} ya no está en tu pedido.`,
    );
  }

  return (
    <div className="carta container">
      <div className="carta__main">
        <Title id="carta-title" className="carta__title">
          La carta
        </Title>
        {loading ? (
          <ResourceState loading />
        ) : error ? (
          <ResourceState title="No pudimos cargar la carta" onRetry={reload}>
            {error.message}
          </ResourceState>
        ) : !data.length ? (
          <ResourceState title="Todavía no hay platos publicados" />
        ) : (
          <>
            <div
              className="categories"
              role="group"
              aria-label="Categorías de la carta"
            >
              {[...categories, ALL].map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active === category}
                  onClick={() => choose(category)}
                >
                  {category || 'Toda la carta'}
                </button>
              ))}
            </div>
            <div ref={list} className="carta__list">
              {categories
                .filter((category) => active === ALL || active === category)
                .map((category) => {
                  const products = data.filter((p) => p.categoria === category);
                  const feature = products.find(
                    (p) => p.destacado && safeImageUrl(p.urlImagen),
                  );
                  return (
                    <section key={category}>
                      <Category>{category}</Category>
                      <ul className="dishes">
                        {(feature
                          ? [feature, ...products.filter((p) => p !== feature)]
                          : products
                        ).map((product) => (
                          <Dish
                            key={product.id}
                            product={product}
                            feature={product === feature}
                            level={level + 2}
                            onChange={change}
                          />
                        ))}
                      </ul>
                    </section>
                  );
                })}
            </div>
          </>
        )}
        <p className="sr-only" role="status">
          {announcement}
        </p>
      </div>
      <aside className="carta__order" aria-label="Resumen del pedido">
        <Order />
      </aside>
      {cart.count > 0 && (
        <a className="order-bar" href="#/carrito">
          <span>
            Ver mi pedido ({cart.count})
          </span>
          <strong>{formatPrice(cart.subtotal / 100)}</strong>
        </a>
      )}
    </div>
  );
}
