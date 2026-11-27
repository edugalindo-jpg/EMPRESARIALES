import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useCart from '../hooks/useCart';
import { getProduct } from '../services/productService';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    getProduct(id)
      .then((data) => active && setProduct(data))
      .catch(() => active && setError('No se pudo cargar el producto.'));
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!product) return <p className="loading">Cargando producto…</p>;

  return (
    <article className="detail">
      <img src={product.image} alt={product.name} />
      <div>
        <h1>{product.name}</h1>
        <p className="category">{product.category?.name}</p>
        <p>{product.description}</p>
        <p className="price">{Number(product.price).toFixed(2)} €</p>
        <p className="stock">Stock disponible: {product.stock}</p>
        <button type="button" onClick={() => addItem(product)}>
          Agregar al carrito
        </button>
        <p>
          <Link to="/cart">Ver carrito</Link>
        </p>
      </div>
    </article>
  );
}
