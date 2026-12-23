"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  /** Prefixed to values in the tooltip, e.g. "$". */
  valuePrefix?: string;
  emptyMessage?: string;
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
}: BarChartCardProps) {
  const hasData = data.some((item) => item.value > 0);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="font-heading text-base font-semibold text-foreground">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}

      {hasData ? (
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, bottom: 0, left: -12 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
                interval={0}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
              />
              <Tooltip
                formatter={(value) => [`${valuePrefix}${value}`, "Total"]}
                cursor={{ fill: "#f1f5f9" }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {data.map((item, index) => (
                  <Cell key={index} fill={item.color ?? "#0f766e"} />
                ))}
              </Bar>
            </BarChart>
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
