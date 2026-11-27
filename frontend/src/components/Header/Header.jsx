import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';

export default function Header() {
  const { user, ready, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const handleExpiry = () => navigate('/login');
    window.addEventListener('auth:expired', handleExpiry);
    return () => window.removeEventListener('auth:expired', handleExpiry);
  }, [navigate]);

  const handleSignOut = () => {
    signOut();
    navigate('/catalog');
  };

  return (
    <nav className="topbar">
      <Link to="/catalog">Catálogo</Link>
      {user?.is_staff && <Link to="/products/new">Nuevo producto</Link>}
      <Link to="/cart">Carrito ({count})</Link>
      <Link to="/orders">Mis pedidos</Link>
      {ready && user ? (
        <>
          <span className="identity">
            {user.username}{user.is_staff ? ' (staff)' : ''}
          </span>
          <button type="button" onClick={handleSignOut}>
            Salir
          </button>
        </>
      ) : (
        <Link to="/login">Ingresar</Link>
      )}
    </nav>
  );
}
