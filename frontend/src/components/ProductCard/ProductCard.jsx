import React from 'react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product, onDelete }) {
  return (
    <article className="product-card">
      <img src={product.image} alt={product.name} />
      <h3>{product.name}</h3>
      <p className="category">{product.category?.name || '—'}</p>
      <p className="description">{product.description}</p>
      <p className="price">{Number(product.price).toFixed(2)} €</p>
      <p className="stock">Stock: {product.stock}</p>
      <div className="actions">
        <Link to={`/products/${product.id}/edit`}>Editar</Link>
        <button type="button" onClick={() => onDelete(product.id)}>
          Eliminar
        </button>
      </div>
    </article>
  );
}
