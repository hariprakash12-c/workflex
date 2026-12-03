
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();
  const location = useLocation();

  // Redirect users who are not logged in.
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Optional role restriction for worker or employer pages.
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = String(user.role || "").toLowerCase();

    const hasPermission = allowedRoles.some(
      (role) => role.toLowerCase() === userRole
    );

    if (!hasPermission) {
   let correctDashboard = "/seeker/dashboard";

if (userRole === "admin") {
  correctDashboard = "/admin/dashboard";
} else if (userRole === "company" || userRole === "employer") {
  correctDashboard = "/employer/dashboard";
}

      return <Navigate to={correctDashboard} replace />;
    }
  }

  return <Outlet />;
}

export default ProtectedRoute;
