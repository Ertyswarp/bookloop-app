
import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { getCurrentUser, logout, type User } from "../services/auth";
import { getToken, setTokens } from "../services/authToken";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = getToken();

      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();

        if (active) {
          setUser(response.user);
        }
      } catch {
        if (active) {
          logout();
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);

  
  useEffect(() => {
    function handleUnauthorized(event: Event) {
      const rejectedToken =
        (event as CustomEvent<{ token: string }>).detail.token;

      if (getToken() === rejectedToken) {
        signOut();
      }
    }

    window.addEventListener(
      "bookloop:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "bookloop:unauthorized",
        handleUnauthorized
      );
    };
  }, []);


  function signIn(token: string, loggedInUser: User, refreshToken?: string) {
    setTokens(token, refreshToken);
    setUser(loggedInUser);
    setLoading(false);
  }

  function signOut() {
    logout();
    setUser(null);
    setLoading(false);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}