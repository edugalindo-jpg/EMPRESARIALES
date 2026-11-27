/** Sign-in and identity calls. */
import api from './apiClient';

export async function login(username, password) {
  const { data } = await api.post('/auth/login/', { username, password });
  return data;
}

export async function getCurrentUser() {
  const { data } = await api.get('/auth/me/');
  return data;
}

export default { login, getCurrentUser };
