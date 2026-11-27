import React, { useEffect, useMemo, useReducer } from 'react';

export const CartContext = React.createContext(null);
const STORAGE_KEY = 'lab14_cart';

function readStoredCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find((item) => item.productId === action.item.productId);
      if (existing) {
        return state.map((item) =>
          item.productId === action.item.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...state, { ...action.item, quantity: 1 }];
    }
    case 'SET_QUANTITY':
      return state
        .map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: Math.max(0, action.quantity) }
            : item,
        )
        .filter((item) => item.quantity > 0);
    case 'REMOVE':
      return state.filter((item) => item.productId !== action.productId);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, undefined, readStoredCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const addItem = (product) =>
      dispatch({
        type: 'ADD',
        item: {
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image || '',
        },
      });
    return {
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      addItem,
      setQuantity: (productId, quantity) =>
        dispatch({ type: 'SET_QUANTITY', productId, quantity }),
      removeItem: (productId) => dispatch({ type: 'REMOVE', productId }),
      clear: () => dispatch({ type: 'CLEAR' }),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
