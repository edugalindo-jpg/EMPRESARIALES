import React, { useState } from 'react';
import { login } from '../services/authService';

export const AuthContext = React.createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('lab14_user') || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('lab14_token') || '');
  const [user, setUser] = useState(readStoredUser);

  const signIn = async (username, password) => {
    const session = await login(username, password);
    localStorage.setItem('lab14_token', session.token);
    localStorage.setItem('lab14_user', JSON.stringify(session.user));
    setToken(session.token);
    setUser(session.user);
    return session.user;
  };

  const signOut = () => {
    localStorage.removeItem('lab14_token');
    localStorage.removeItem('lab14_user');
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, ready: true, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
