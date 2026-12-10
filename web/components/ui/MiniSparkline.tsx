"use client";

import { useId } from "react";

export interface SparklinePoint {
  readonly year: number;
  readonly value: number;
}

export interface MiniSparklineProps {
  readonly series: readonly SparklinePoint[];
  readonly strokeColor: string;
  readonly ariaLabel: string;
  readonly variant?: "compact" | "detailed";
  readonly headerTitle?: string;
  readonly headerRangeLabel?: string;
  readonly showArea?: boolean;
}

/**
 * Shared accessible SVG sparkline used across Homepage Sectoral Cards,
 * `RegionalComparator` (`compact`), and `RegionDetailPanel` (`detailed`).
 */
export function MiniSparkline({
  series,
  strokeColor,
  ariaLabel,
  variant = "compact",
  headerTitle,
  headerRangeLabel,
  showArea = true,
}: MiniSparklineProps) {
  const gradId = useId();
  if (series.length < 2) return null;

  const isDetailed = variant === "detailed";
  const width = isDetailed ? 240 : 120;
  const height = isDetailed ? 58 : 34;
  const padX = isDetailed ? 10 : 4;
  const padY = isDetailed ? 10 : 5;

  const vals = series.map((s) => s.value);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const span = maxVal - minVal || 1;

  const coords = series.map((pt, idx) => {
    const x = padX + (idx / (series.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (pt.value - minVal) / span) * (height - padY * 2);
    return { x, y, pt };
  });

  const polylinePoints = coords
    .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");

  const firstCoord = coords[0]!;
  const lastCoord = coords[coords.length - 1]!;
  const areaPath = `M ${firstCoord.x.toFixed(1)} ${height - 1} L ${coords
    .map((c) => `${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" L ")} L ${lastCoord.x.toFixed(1)} ${height - 1} Z`;

  const lastYear = series[series.length - 1]?.year;

  const svg = (
    <svg
      role="img"
      aria-label={ariaLabel}
      width={isDetailed ? undefined : width}
      height={isDetailed ? undefined : height}
      viewBox={`0 0 ${width} ${height}`}
      className={
        isDetailed
          ? "mt-1.5 h-14 w-full overflow-visible"
          : "overflow-visible"
      }
    >
      {showArea && (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
      )}
      <line
        x1={padX}
        y1={(height / 2).toFixed(1)}
        x2={width - padX}
        y2={(height / 2).toFixed(1)}
        stroke="#DCE3EE"
        strokeWidth={1}
        strokeDasharray="2 3"
      />
      {showArea && <path d={areaPath} fill={`url(#${gradId})`} />}
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth={isDetailed ? 2.4 : 2.1}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polylinePoints}
      />
      {!isDetailed && (
        <>
          <circle
            cx={firstCoord.x}
            cy={firstCoord.y}
            r={2.2}
            fill="#FFFFFF"
            stroke={strokeColor}
            strokeWidth={1.5}
          />
          <circle
            cx={lastCoord.x}
            cy={lastCoord.y}
            r={5}
            fill={strokeColor}
            fillOpacity={0.18}
          />
          <circle
            cx={lastCoord.x}
            cy={lastCoord.y}
            r={2.7}
            fill="#0B2D5B"
            stroke="#FFFFFF"
            strokeWidth={1.2}
          />
        </>
      )}
      {isDetailed &&
        coords.map(({ x, y, pt }) => (
          <g key={pt.year}>
            {pt.year === lastYear && (
              <circle cx={x} cy={y} r={6.5} fill={strokeColor} fillOpacity={0.18} />
            )}
            <circle
              cx={x}
              cy={y}
              r={pt.year === lastYear ? 4 : 2.6}
              fill={pt.year === lastYear ? "#0B2D5B" : strokeColor}
              stroke="#FFFFFF"
              strokeWidth={1.4}
            />
          </g>
        ))}
    </svg>
  );

  if (!isDetailed) {
    return svg;
  }

  return (
    <div className="rounded-xl border border-li-border-soft bg-li-canvas px-3.5 py-3">
      {(headerTitle || headerRangeLabel) && (
        <div className="flex items-center justify-between text-[11px] text-li-secondary">
          <span className="font-medium">{headerTitle}</span>
          {headerRangeLabel && (
            <span className="font-semibold text-li-navy tabular-nums">
              {headerRangeLabel}
            </span>
          )}
        </div>
      )}
      {svg}
    </div>
  );
}
