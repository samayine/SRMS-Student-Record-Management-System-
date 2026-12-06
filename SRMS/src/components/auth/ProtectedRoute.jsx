import PropTypes from "prop-types";
import { Link, Navigate } from "react-router-dom";
import { ROLE_HOME_PATHS, useAuth } from "../../context/authHelpers";

/**
 * Enforces JWT session presence and role-based portal authorization.
 */
function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-sm font-medium text-gray-600">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackHome = ROLE_HOME_PATHS[user.role] || "/";
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            403 — Access Denied
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Your account ({user.role}) does not have permission to view this
            portal.
          </p>
          <Link
            to={fallbackHome}
            className="inline-block bg-custom-blue text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:opacity-95"
          >
            Go to Your Portal
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

ProtectedRoute.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
  children: PropTypes.node.isRequired,
};

export default ProtectedRoute;
