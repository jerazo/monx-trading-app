import React, { createContext, useContext, useMemo, useState } from 'react';
import { setAuthToken } from '../api';

type AuthContextValue = {
  token?: string;
  setToken: (token?: string) => void;
};

const AuthContext = createContext<AuthContextValue>({ setToken: () => {} });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, _setToken] = useState<string | undefined>(undefined);

  const setToken = (t?: string) => {
    _setToken(t);
    setAuthToken(t);
  };

  const value = useMemo(() => ({ token, setToken }), [token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
