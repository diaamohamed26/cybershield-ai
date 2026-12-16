
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldCheck, Loader2 } from "lucide-react";

import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Wait until authentication is initialized.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d18]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10">
            <ShieldCheck size={28} className="text-blue-400" />
          </div>

          <Loader2
            size={24}
            className="animate-spin text-blue-400"
          />

          <p className="text-sm text-slate-400">
            Verifying your security session...
          </p>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated visitors.
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Check allowed roles.
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role)
  ) {
    const destination =
      user?.role === "admin" ? "/admin" : "/user";

    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
