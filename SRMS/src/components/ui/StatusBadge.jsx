import PropTypes from "prop-types";

const STATUS_STYLES = {
  Paid: "bg-green-100 text-green-800 border-green-200",
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Unpaid: "bg-red-100 text-red-800 border-red-200",
};

/**
 * Semantic pill badge for payment and status indicators.
 */
function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || "bg-gray-100 text-gray-800 border-gray-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {status}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
};

export default StatusBadge;
