import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";

export function ProtectedRoute() {
  const { student, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="py-24 text-center text-muted-foreground">Checking your session…</p>;
  }

  if (!student) {
    return <Navigate to="/portal" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
