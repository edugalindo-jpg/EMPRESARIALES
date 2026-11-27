import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { listMyOrders } from '../services/orderService';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    listMyOrders()
      .then((data) => active && setOrders(data.results || data))
      .catch(() => active && setError('No se pudieron cargar tus pedidos.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user?.id]);

  if (loading) return <p className="loading">Cargando pedidos…</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h1>Mis pedidos</h1>
      {orders.length === 0 ? (
        <p>Aún no tienes pedidos. <Link to="/catalog">Ir al catálogo</Link></p>
      ) : (
        orders.map((order) => (
          <article key={order.id} className="order">
            <h2>
              Pedido #{order.id} — {order.status}
            </h2>
            <p>Fecha: {new Date(order.created_at).toLocaleString()}</p>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.product_name} @ {item.unit_price} € ={' '}
                  {item.line_total} €
                </li>
              ))}
            </ul>
            <p className="total">Total confirmado: {order.total} €</p>
          </article>
        ))
      )}
    </section>
  );
}
