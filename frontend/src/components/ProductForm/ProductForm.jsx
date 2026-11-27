import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listCategories } from '../../services/categoryService';
import {
  createProduct,
  getProduct,
  updateProduct,
} from '../../services/productService';

const EMPTY = {
  name: '',
  description: '',
  price: '',
  stock: '1',
  image: '',
  category_id: '',
};

export default function ProductForm({ productId }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listCategories()
      .then((data) => active && setCategories(data))
      .catch(() => active && setError('No se pudieron cargar las categorías.'));
    if (productId) {
      getProduct(productId)
        .then((product) =>
          active &&
          setForm({
            name: product.name,
            description: product.description,
            price: product.price,
            stock: String(product.stock),
            image: product.image,
            category_id: String(product.category_id || product.category?.id || ''),
          }),
        )
        .catch(() => active && setError('No se pudo cargar el producto.'));
    }
    return () => {
      active = false;
    };
  }, [productId]);

  const change = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const payload = {
      name: form.name,
      description: form.description,
      price: form.price,
      stock: Number(form.stock),
      image: form.image,
      category_id: Number(form.category_id),
    };
    try {
      if (productId) await updateProduct(productId, payload);
      else await createProduct(payload);
      navigate('/catalog');
    } catch (requestError) {
      const data = requestError.response?.data || {};
      setError(
        Object.entries(data)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join(' | ') || 'No se pudo guardar el producto.',
      );
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{productId ? 'Editar producto' : 'Nuevo producto'}</h2>
      <label>Nombre<input value={form.name} onChange={change('name')} /></label>
      <label>Descripción<input value={form.description} onChange={change('description')} /></label>
      <label>Precio<input value={form.price} onChange={change('price')} /></label>
      <label>Stock<input type="number" value={form.stock} onChange={change('stock')} /></label>
      <label>URL de imagen<input value={form.image} onChange={change('image')} /></label>
      <label>
        Categoría
        <select value={form.category_id} onChange={change('category_id')}>
          <option value="">Selecciona una categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Guardar producto</button>
    </form>
  );
}
