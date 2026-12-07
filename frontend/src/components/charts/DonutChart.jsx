import { useState } from "react";
import PropTypes from "prop-types";

const SIZE = 180;
const STROKE = 28;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Interactive SVG donut chart with center summary and detailed legend.
 */
function DonutChart({
  segments,
  centerValue,
  centerLabel,
  ariaLabel = "Donut chart",
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const total = segments.reduce((sum, seg) => sum + Number(seg.value || 0), 0);

  let cumulativePercent = 0;
  const computedSegments = segments.map((seg, index) => {
    const value = Number(seg.value || 0);
    const ratio = total > 0 ? value / total : 0;
    const dashArray = `${ratio * CIRCUMFERENCE} ${CIRCUMFERENCE}`;
    const dashOffset = -cumulativePercent * CIRCUMFERENCE;
    cumulativePercent += ratio;
    return {
      ...seg,
      index,
      value,
      percent: total > 0 ? Math.round(ratio * 100) : 0,
      dashArray,
      dashOffset,
    };
  });

  const activeSegment =
    hoveredIndex !== null ? computedSegments[hoveredIndex] : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0">
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={ariaLabel}
          className="-rotate-90"
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="#F3F4F6"
            strokeWidth={STROKE}
          />
          {computedSegments.map((seg) =>
            seg.value > 0 ? (
              <circle
                key={seg.label}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={seg.color}
                strokeWidth={hoveredIndex === seg.index ? STROKE + 4 : STROKE}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredIndex(seg.index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
            ) : null
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-lg font-bold text-gray-900 leading-tight">
            {activeSegment ? `${activeSegment.percent}%` : centerValue}
          </span>
          <span className="text-[11px] text-gray-500 mt-0.5">
            {activeSegment ? activeSegment.label : centerLabel}
          </span>
        </div>
      </div>

      <ul className="flex-1 w-full space-y-2.5 text-sm">
        {computedSegments.map((seg) => (
          <li
            key={seg.label}
            onMouseEnter={() => setHoveredIndex(seg.index)}
            onMouseLeave={() => setHoveredIndex(null)}
            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg border transition-colors cursor-default ${
              hoveredIndex === seg.index
                ? "bg-gray-50 border-gray-300"
                : "border-gray-100"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <div className="min-w-0">
                <p className="font-medium text-gray-800 truncate">
                  {seg.label}
                </p>
                {seg.detail && (
                  <p className="text-xs text-gray-500">{seg.detail}</p>
                )}
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-semibold text-gray-900">{seg.displayValue}</p>
              <p className="text-xs text-gray-500">{seg.percent}%</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

DonutChart.propTypes = {
  segments: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
      displayValue: PropTypes.string.isRequired,
      detail: PropTypes.string,
      color: PropTypes.string.isRequired,
    })
  ).isRequired,
  centerValue: PropTypes.string.isRequired,
  centerLabel: PropTypes.string.isRequired,
  ariaLabel: PropTypes.string,
};

export default DonutChart;
