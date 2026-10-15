import { useMemo, useState } from 'react';
import { getProductos } from '../services/catalogoService.js';
import { useAsyncResource } from '../utils/useAsyncResource.js';
import ProductList from '../components/ProductList.jsx';
import ResourceState from '../components/ResourceState.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';

export default function MenuPage() {
  const { data, loading, error, reload } = useAsyncResource(getProductos, 'No pudimos cargar la carta. Volvé a intentarlo más tarde.');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const categories = useMemo(() => [...new Set((data || []).map((product) => product.categoria).filter(Boolean))], [data]);
  const products = (data || []).filter((product) => (!category || product.categoria === category) && `${product.nombre} ${product.descripcion || ''}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));

  return <div className="container page">
    <a className="back-link" href="#/">Volver al inicio</a><div className="page-heading"><div><h1>La carta.</h1><p>Cocina americana para compartir.</p></div><a className="button button--primary" href="#/reservar">Reservar mesa <Icon name="arrow" /></a></div>
    {loading ? <ResourceState loading /> : error ? <ResourceState title="La carta todavía no está disponible" onRetry={reload}>Podés reservar tu mesa y conocer nuestra propuesta en el local.</ResourceState> : !data.length ? <ResourceState title="Todavía no hay platos publicados">Volvé a visitarnos pronto.</ResourceState> : <>
      <div className="filters"><Field label="Buscar un plato" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nombre o descripción" /><Field label="Categoría" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Todas las categorías</option>{categories.map((item) => <option key={item}>{item}</option>)}</Field></div>
      <p className="results-count" role="status">{products.length} {products.length === 1 ? 'plato' : 'platos'}</p>
      {products.length ? <ProductList products={products} /> : <ResourceState title="No encontramos ese plato">Probá con otro nombre o categoría.</ResourceState>}
    </>}
  </div>;
}
