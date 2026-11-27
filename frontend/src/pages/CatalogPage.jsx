import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryFilter from '../components/CategoryFilter';
import ProductCard from '../components/ProductCard';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';
import useCatalog from '../hooks/useCatalog';
import { deleteProduct } from '../services/productService';

export default function CatalogPage() {
  const {
    categories,
    products,
    category,
    setCategory,
    loading,
    error,
    reload,
  } = useCatalog();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [actionError, setActionError] = useState('');
  const canEdit = Boolean(user?.is_staff);

  const handleDelete = async (id) => {
    setActionError('');
    try {
      await deleteProduct(id);
      reload();
    } catch {
      setActionError('No se pudo eliminar el producto.');
    }
  };

  return (
    <section>
      <h1>Catálogo</h1>
      <CategoryFilter categories={categories} selected={category} onSelect={setCategory} />
      {canEdit && <Link to="/products/new">Nuevo producto</Link>}
      {actionError && <p className="error">{actionError}</p>}
      {loading && <p className="loading">Cargando catálogo…</p>}
      {!loading && error && (
        <div className="error-panel">
          <p>{error}</p>
          <button type="button" onClick={reload}>Reintentar</button>
        </div>
      )}
      {!loading && !error && (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onDelete={handleDelete}
              onAdd={addItem}
              canEdit={canEdit}
            />
          ))}
        </div>
      )}
    </section>
  );
}
