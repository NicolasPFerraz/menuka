import React, { createContext, useContext, useEffect, useState } from "react";
import { authService } from "@/services/authService";

type AuthContextType = {
  user: any | null;
  setUser: (u: any | null) => void;
  refreshAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);

  const refreshAuth = async () => {
    try {
      const result = await authService.authCustomer();
      if (result && (result as any).authenticated) {
        setUser({});
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    // run once on mount to hydrate auth state
    refreshAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within AuthProvider");
  return ctx;
}
