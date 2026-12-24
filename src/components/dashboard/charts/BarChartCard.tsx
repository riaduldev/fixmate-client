"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface BarChartDatum {
  name: string;
  value: number;
  /** Bar colour; defaults to the brand teal. */
  color?: string;
}

interface BarChartCardProps {
  title: string;
  description?: string;
  data: BarChartDatum[];
  /** Prefixed to values in the axis, labels and tooltip, e.g. "$". */
  valuePrefix?: string;
  emptyMessage?: string;
  /**
   * "horizontal" draws bars left-to-right, which reads much better when the
   * names are long (e.g. service titles). Default is classic vertical bars.
   */
  orientation?: "vertical" | "horizontal";
  /** Chart height in pixels. */
  height?: number;
}

const AXIS_COLOR = "var(--muted-foreground)";
const GRID_COLOR = "var(--border)";
const BAR_COLOR = "var(--chart-1)";
const CURSOR_COLOR = "var(--muted)";

/** 1500 -> "$1.5k", 250 -> "$250" (keeps big axes readable). */
function formatCompact(value: number, prefix: string): string {
  if (Math.abs(value) >= 1000) {
    const thousands = value / 1000;
    return `${prefix}${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`;
  }
  return `${prefix}${value}`;
}

/** Long service names are cut in the axis; the tooltip shows the full one. */
function shortName(name: string, max = 16): string {
  return name.length > max ? `${name.slice(0, max - 1)}\u2026` : name;
}

/** Small styled tooltip shared by both orientations. */
function ChartTooltip({
  active,
  payload,
  valuePrefix = "",
}: {
  active?: boolean;
  payload?: Array<{ value?: number | string; payload?: BarChartDatum }>;
  valuePrefix?: string;
}) {
  const item = payload?.[0];
  if (!active || !item) return null;

  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 shadow-md">
      <p className="text-xs font-medium text-muted-foreground">
        {item.payload?.name}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-foreground">
        {valuePrefix}
        {Number(item.value ?? 0).toLocaleString()}
      </p>
    </div>
  );
}

/**
 * One reusable bar-chart card (Recharts) fed with real API data.
 * Renders a friendly empty state instead of an empty axis when there is
 * nothing to show.
 */
export default function BarChartCard({
  title,
  description,
  data,
  valuePrefix = "",
  emptyMessage = "No data yet.",
  orientation = "vertical",
  height = 256,
}: BarChartCardProps) {
  const hasData = data.some((item) => item.value > 0);
  const horizontal = orientation === "horizontal";

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="font-heading text-base font-semibold text-foreground">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}

      {hasData ? (
        <div className="mt-4 w-full" style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            {horizontal ? (
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 32, bottom: 0, left: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={GRID_COLOR}
                />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: AXIS_COLOR }}
                  tickFormatter={(value) => formatCompact(Number(value), valuePrefix)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={104}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: AXIS_COLOR }}
                  tickFormatter={(name) => shortName(String(name), 13)}
                />
                <Tooltip
                  content={<ChartTooltip valuePrefix={valuePrefix} />}
                  cursor={{ fill: CURSOR_COLOR }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                  {data.map((item, index) => (
                    <Cell key={index} fill={item.color ?? BAR_COLOR} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    fill={AXIS_COLOR}
                    fontSize={11}
                    formatter={(value) => formatCompact(Number(value), valuePrefix)}
                  />
                </Bar>
              </BarChart>
            ) : (
              <BarChart
                data={data}
                margin={{ top: 8, right: 8, bottom: 0, left: -8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={GRID_COLOR}
                />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: AXIS_COLOR }}
                  interval="preserveStartEnd"
                  minTickGap={4}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: AXIS_COLOR }}
                  tickFormatter={(value) => formatCompact(Number(value), valuePrefix)}
                />
                <Tooltip
                  content={<ChartTooltip valuePrefix={valuePrefix} />}
                  cursor={{ fill: CURSOR_COLOR }}
                />
                <Bar
                  dataKey="value"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                  background={{ fill: CURSOR_COLOR }}
                >
                  {data.map((item, index) => (
                    <Cell key={index} fill={item.color ?? BAR_COLOR} />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
