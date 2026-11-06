import { useState } from 'react';
import ProductList from '../components/ProductList.jsx';
import ResourceState from '../components/ResourceState.jsx';
import Field from '../components/Field.jsx';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { listProducts } from '../services/siteService.js';
import { useErrorNotification } from '../components/Notifications.jsx';
export default function MenuPage() {
  const { data, loading, error, reload } = useAsyncResource(listProducts);
  useErrorNotification(error);
  const [category, setCategory] = useState('');
  return (
    <div className="container page">
      <a href="#/">Volver al inicio</a>
      <div className="page-heading">
        <h1>La carta</h1>
        <p>Cocina americana para compartir.</p>
        <a href="#/carrito">Ver mi carrito</a>
      </div>
      {loading ? (
        <ResourceState loading />
      ) : error ? (
        <ResourceState title="No pudimos cargar la carta" onRetry={reload}>
          {error.message}
        </ResourceState>
      ) : !data.length ? (
        <ResourceState title="Todavía no hay productos publicados" />
      ) : (
        <>
          <Field
            label="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Todas</option>
            {[...new Set(data.map((p) => p.categoria))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Field>
          <ProductList
            products={data.filter((p) => !category || p.categoria === category)}
          />
        </>
      )}
    </div>
  );
}
