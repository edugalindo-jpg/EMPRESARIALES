import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';
import { createOrder } from '../services/orderService';

export default function CartPage() {
  const { items, count, total, setQuantity, removeItem, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCheckout = async () => {
    setError('');
    setSubmitting(true);
    try {
      await createOrder(
        items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
      );
      clear();
      navigate('/orders');
    } catch (requestError) {
      const data = requestError.response?.data || {};
      const detail = Array.isArray(data)
        ? data.join(' ')
        : Array.isArray(data.items)
          ? data.items.join(' ')
          : data.detail;
      setError(detail || 'No se pudo confirmar el pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1>Carrito</h1>
      {items.length === 0 ? (
        <p>Tu carrito está vacío. <Link to="/catalog">Ir al catálogo</Link></p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Precio</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.productId}>
                  <td>{item.name}</td>
                  <td>{item.price.toFixed(2)} €</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(event) =>
                        setQuantity(item.productId, Number(event.target.value))
                      }
                    />
                  </td>
                  <td>{(item.price * item.quantity).toFixed(2)} €</td>
                  <td>
                    <button type="button" onClick={() => removeItem(item.productId)}>
                      Quitar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="total">Total provisional: {total.toFixed(2)} €</p>
          <p className="hint">
            {count} artículo(s). El servidor confirmará el total y descontará el stock.
          </p>
          {error && <p className="error" role="alert">{error}</p>}
          {user ? (
            <button type="button" onClick={handleCheckout} disabled={submitting}>
              {submitting ? 'Confirmando…' : 'Confirmar pedido'}
            </button>
          ) : (
            <p>
              <Link to="/login">Ingresa para confirmar el pedido</Link>
            </p>
          )}
        </>
      )}
    </section>
  );
}
