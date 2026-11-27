import React from 'react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product, onDelete, onAdd, canEdit }) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`}>
        <img src={product.image} alt={product.name} />
      </Link>
      <h3>
        <Link to={`/products/${product.id}`}>{product.name}</Link>
      </h3>
      <p className="category">{product.category?.name || '—'}</p>
      <p className="description">{product.description}</p>
      <p className="price">{Number(product.price).toFixed(2)} €</p>
      <p className="stock">Stock: {product.stock}</p>
      <div className="actions">
        <button type="button" onClick={() => onAdd(product)}>
          Agregar
        </button>
        {canEdit && (
          <>
            <Link to={`/products/${product.id}/edit`}>Editar</Link>
            <button type="button" onClick={() => onDelete(product.id)}>
              Eliminar
            </button>
          </>
        )}
      </div>
    </article>
  );
}
