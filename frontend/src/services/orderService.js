/** Authenticated order calls used by checkout and my orders. */
import api from './apiClient';

export async function listMyOrders() {
  const { data } = await api.get('/orders/mine/');
  return data;
}

export async function createOrder(items) {
  const { data } = await api.post('/orders/', { items });
  return data;
}

export default { listMyOrders, createOrder };
