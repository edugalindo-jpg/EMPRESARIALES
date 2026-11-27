import { useEffect, useState } from 'react';
import { listCategories } from '../services/categoryService';
import { listProducts } from '../services/productService';

/** Loads categories from the API and products filtered by the selected one. */
export default function useCatalog() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([listCategories(), listProducts(category)])
      .then(([categoryData, productData]) => {
        if (!active) return;
        setCategories(categoryData);
        setProducts(productData.results || productData);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Error al cargar el catálogo.');
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [category, reloadKey]);

  return {
    categories,
    products,
    category,
    setCategory,
    loading,
    error,
    reload: () => setReloadKey((key) => key + 1),
  };
}
