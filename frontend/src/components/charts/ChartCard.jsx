import PropTypes from "prop-types";

/**
 * Shared card container for analytics charts with optional header badge and empty state.
 */
function ChartCard({ title, subtitle, badge, isEmpty, emptyMessage, children }) {
  return (
    <figure className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {badge && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-light-blue text-custom-blue">
            {badge}
          </span>
        )}
      </div>

      {isEmpty ? (
        <div className="flex-1 min-h-[200px] flex items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
          {emptyMessage || "No chart data available yet."}
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between">{children}</div>
      )}
    </figure>
  );
}

ChartCard.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  badge: PropTypes.string,
  isEmpty: PropTypes.bool,
  emptyMessage: PropTypes.string,
  children: PropTypes.node,
};

export default ChartCard;
