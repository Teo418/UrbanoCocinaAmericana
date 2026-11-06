import ProductList from './ProductList.jsx';
import ResourceState from './ResourceState.jsx';
import { listProducts } from '../services/siteService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import { useErrorNotification } from './Notifications.jsx';
export default function CatalogPreview() {
  const r = useAsyncResource(listProducts);
  useErrorNotification(r.error);
  if (r.loading) return <ResourceState loading />;
  if (r.error)
    return (
      <ResourceState
        title="No pudimos cargar los destacados"
        onRetry={r.reload}
      >
        {r.error.message}
      </ResourceState>
    );
  const products = r.data.filter((p) => p.destacado).slice(0, 4);
  return products.length ? (
    <ProductList products={products} />
  ) : (
    <ResourceState title="Pronto habrá productos destacados" />
  );
}
