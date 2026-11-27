import React, { useEffect, useState } from 'react';
import { clearTokens, setTokens } from '../services/apiClient';
import { login } from '../services/authService';

export const AuthContext = React.createContext(null);
const USER_KEY = 'lab14_user';

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    const handleExpiry = () => setUser(null);
    window.addEventListener('auth:expired', handleExpiry);
    return () => window.removeEventListener('auth:expired', handleExpiry);
  }, []);

  const signIn = async (username, password) => {
    const session = await login(username, password);
    setTokens({ access: session.access, refresh: session.refresh });
    localStorage.setItem(USER_KEY, JSON.stringify(session.user));
    setUser(session.user);
    return session.user;
  };

  const signOut = () => {
    clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, ready: true, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
