import { useAuthContext } from "@/contexts/AuthContext";

// Thin wrapper around the AuthContext so existing imports keep working.
export function useAuthSync() {
  const { user, setUser, refreshAuth } = useAuthContext();
  return { user, setUser, refreshAuth };
}
