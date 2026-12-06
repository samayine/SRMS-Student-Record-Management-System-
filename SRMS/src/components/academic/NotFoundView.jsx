import PropTypes from "prop-types";
import { Link } from "react-router-dom";

/**
 * Shared 404 fallback card for nested role portal routes.
 */
function NotFoundView({ homePath, portalName }) {
  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        404 — Page Not Found
      </h2>
      <p className="text-sm text-gray-600 mb-6">
        The {portalName} page you requested does not exist.
      </p>
      <Link
        to={homePath}
        className="inline-block bg-custom-blue text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:opacity-95 transition-opacity"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}

NotFoundView.propTypes = {
  homePath: PropTypes.string.isRequired,
  portalName: PropTypes.string.isRequired,
};

export default NotFoundView;
