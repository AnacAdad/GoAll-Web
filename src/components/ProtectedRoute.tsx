import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "../config/firebaseConfig";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [state, setState] = useState<{
    user: User | null;
    loading: boolean;
    hasAuthenticated: boolean;
  }>({ user: null, loading: true, hasAuthenticated: false });
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        setState((previous) => ({
          user,
          loading: false,
          hasAuthenticated: previous.hasAuthenticated || Boolean(user),
        }));
      }),
    [],
  );
  if (state.loading)
    return (
      <p role="status" className="p-8">
        Carregando…
      </p>
    );
  if (!state.user) {
    // Sair de uma área protegida retorna à consulta pública; acesso inicial pede login.
    return state.hasAuthenticated ? (
      <Navigate to="/" replace />
    ) : (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <>{children}</>;
}
