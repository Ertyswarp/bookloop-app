import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/useAuth";

/** Restricts nested routes to administrators (RBAC, SRS 3.2.2). */
export default function AdminRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Checking authentication...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "ADMIN") {
    return (
      <main>
        <h1>403 — Access denied</h1>
        <p>This page is reserved for administrators.</p>
      </main>
    );
  }

  return <Outlet />;
}
