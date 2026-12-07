import { useState } from "react";
import PropTypes from "prop-types";

const VIEW_WIDTH = 560;
const VIEW_HEIGHT = 240;
const PADDING = { top: 20, right: 16, bottom: 44, left: 40 };

/**
 * Responsive interactive SVG bar chart supporting single-series and grouped multi-series data.
 */
function BarChart({
  data,
  series,
  maxValue,
  unit = "",
  ariaLabel = "Bar chart",
}) {
  const [activeTip, setActiveTip] = useState(null);

  const plotWidth = VIEW_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = VIEW_HEIGHT - PADDING.top - PADDING.bottom;

  const computedMax = (() => {
    if (typeof maxValue === "number" && maxValue > 0) return maxValue;
    let peak = 0;
    for (const item of data) {
      for (const s of series) {
        const val = Number(item[s.key] || 0);
        if (val > peak) peak = val;
      }
    }
    if (peak <= 0) return 10;
    if (peak <= 10) return Math.ceil(peak);
    return Math.ceil(peak / 10) * 10;
  })();

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(computedMax * ratio)
  );

  const groupWidth = data.length > 0 ? plotWidth / data.length : plotWidth;
  const innerGroupPad = Math.min(18, groupWidth * 0.22);
  const availableGroupWidth = Math.max(8, groupWidth - innerGroupPad);
  const barGap = series.length > 1 ? 4 : 0;
  const barWidth = Math.max(
    6,
    Math.min(
      36,
      (availableGroupWidth - barGap * (series.length - 1)) / series.length
    )
  );
  const totalBarsWidth =
    barWidth * series.length + barGap * (series.length - 1);

  return (
    <div className="space-y-3">
      {series.length > 1 && (
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
          {series.map((s) => (
            <div key={s.key} className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-sm inline-block"
                style={{ backgroundColor: s.color }}
              />
              <span className="font-medium">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="relative">
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          role="img"
          aria-label={ariaLabel}
          className="w-full h-auto overflow-visible select-none"
        >
          {/* Horizontal grid lines & Y-axis labels */}
          {ticks.map((tickValue, idx) => {
            const y =
              PADDING.top +
              plotHeight -
              (tickValue / computedMax) * plotHeight;
            return (
              <g key={`${tickValue}-${idx}`}>
                <line
                  x1={PADDING.left}
                  y1={y}
                  x2={VIEW_WIDTH - PADDING.right}
                  y2={y}
                  stroke="#E5E7EB"
                  strokeDasharray={idx === 0 ? undefined : "3 3"}
                />
                <text
                  x={PADDING.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-gray-500 text-[11px]"
                >
                  {tickValue}
                </text>
              </g>
            );
          })}

          {/* Grouped bars */}
          {data.map((item, groupIdx) => {
            const groupCenterX =
              PADDING.left + groupIdx * groupWidth + groupWidth / 2;
            const startX = groupCenterX - totalBarsWidth / 2;
            const labelText =
              item.label.length > 12
                ? `${item.label.slice(0, 11)}…`
                : item.label;

            return (
              <g key={item.label}>
                {series.map((s, seriesIdx) => {
                  const val = Number(item[s.key] || 0);
                  const barHeight =
                    computedMax > 0
                      ? Math.max(0, (val / computedMax) * plotHeight)
                      : 0;
                  const x = startX + seriesIdx * (barWidth + barGap);
                  const y = PADDING.top + plotHeight - barHeight;
                  const isActive =
                    activeTip?.groupIdx === groupIdx &&
                    activeTip?.seriesIdx === seriesIdx;

                  return (
                    <g
                      key={s.key}
                      tabIndex={0}
                      role="listitem"
                      aria-label={`${item.label} ${s.label}: ${val}${unit}`}
                      className="cursor-pointer outline-none"
                      onMouseEnter={() =>
                        setActiveTip({
                          groupIdx,
                          seriesIdx,
                          x: x + barWidth / 2,
                          y,
                          title: item.label,
                          seriesLabel: s.label,
                          value: val,
                        })
                      }
                      onFocus={() =>
                        setActiveTip({
                          groupIdx,
                          seriesIdx,
                          x: x + barWidth / 2,
                          y,
                          title: item.label,
                          seriesLabel: s.label,
                          value: val,
                        })
                      }
                      onMouseLeave={() => setActiveTip(null)}
                      onBlur={() => setActiveTip(null)}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx={4}
                        fill={s.color}
                        opacity={activeTip && !isActive ? 0.65 : 1}
                        className="transition-opacity duration-150"
                      />
                      {series.length === 1 && val > 0 && (
                        <text
                          x={x + barWidth / 2}
                          y={Math.max(PADDING.top + 10, y - 5)}
                          textAnchor="middle"
                          className="fill-gray-700 text-[11px] font-semibold"
                        >
                          {val}
                          {unit}
                        </text>
                      )}
                    </g>
                  );
                })}

                <text
                  x={groupCenterX}
                  y={VIEW_HEIGHT - 16}
                  textAnchor="middle"
                  className="fill-gray-600 text-[11px] font-medium"
                >
                  {labelText}
                </text>
              </g>
            );
          })}

          {/* Hover / focus tooltip */}
          {activeTip && (
            <g pointerEvents="none">
              <rect
                x={Math.min(
                  VIEW_WIDTH - 146,
                  Math.max(PADDING.left, activeTip.x - 68)
                )}
                y={Math.max(2, activeTip.y - 42)}
                width={136}
                height={34}
                rx={6}
                fill="#111827"
                opacity={0.94}
              />
              <text
                x={
                  Math.min(
                    VIEW_WIDTH - 146,
                    Math.max(PADDING.left, activeTip.x - 68)
                  ) + 68
                }
                y={Math.max(2, activeTip.y - 42) + 14}
                textAnchor="middle"
                className="fill-gray-300 text-[10px]"
              >
                {activeTip.title}
              </text>
              <text
                x={
                  Math.min(
                    VIEW_WIDTH - 146,
                    Math.max(PADDING.left, activeTip.x - 68)
                  ) + 68
                }
                y={Math.max(2, activeTip.y - 42) + 27}
                textAnchor="middle"
                className="fill-white text-[11px] font-semibold"
              >
                {activeTip.seriesLabel}: {activeTip.value}
                {unit}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

BarChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  series: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      color: PropTypes.string.isRequired,
    })
  ).isRequired,
  maxValue: PropTypes.number,
  unit: PropTypes.string,
  ariaLabel: PropTypes.string,
};

export default BarChart;
