/** Category API calls. */
import api from './apiClient';

export async function listCategories() {
  const { data } = await api.get('/categories/');
  return data.results || data;
}

export default { listCategories };
