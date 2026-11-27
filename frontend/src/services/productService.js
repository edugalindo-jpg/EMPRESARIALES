/** Product API calls used by the catalog screens. */
import api from './apiClient';

export async function listProducts(categoryId) {
  const params = categoryId ? { params: { category: categoryId } } : {};
  const { data } = await api.get('/products/', params);
  return data;
}

export async function getProduct(id) {
  const { data } = await api.get(`/products/${id}/`);
  return data;
}

export async function createProduct(payload) {
  const { data } = await api.post('/products/', payload);
  return data;
}

export async function updateProduct(id, payload) {
  const { data } = await api.patch(`/products/${id}/`, payload);
  return data;
}

export async function deleteProduct(id) {
  await api.delete(`/products/${id}/`);
}

export default {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
