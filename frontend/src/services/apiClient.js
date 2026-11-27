/** Single place that owns JWT storage, refresh and the Authorization header. */
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const ACCESS_KEY = 'lab15_access';
const REFRESH_KEY = 'lab15_refresh';
const USER_KEY = 'lab14_user';

let accessToken = localStorage.getItem(ACCESS_KEY) || '';
let refreshToken = localStorage.getItem(REFRESH_KEY) || '';
let refreshPromise = null;

export function setTokens(tokens) {
  accessToken = tokens.access || '';
  if (tokens.refresh) refreshToken = tokens.refresh;
  localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearTokens() {
  accessToken = '';
  refreshToken = '';
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new CustomEvent('auth:expired'));
}

function refreshAccess() {
  if (!refreshToken) return Promise.reject(new Error('No refresh token.'));
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_URL}/auth/refresh/`, { refresh: refreshToken })
      .then(({ data }) => {
        setTokens({ access: data.access, refresh: refreshToken });
        return data.access;
      })
      .catch((error) => {
        clearTokens();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry && refreshToken) {
      original._retry = true;
      try {
        const token = await refreshAccess();
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        return Promise.reject(error);
      }
    }
    if (error.response?.status === 401) clearTokens();
    return Promise.reject(error);
  },
);

export default api;
