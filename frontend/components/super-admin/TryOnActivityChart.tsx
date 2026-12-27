"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ActivityPoint {
  date: string;
  count: number;
  fullDate?: string;
}

interface TryOnActivityChartProps {
  data: ActivityPoint[];
}

export function TryOnActivityChart({ data }: TryOnActivityChartProps) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: -8 }}>
        <CartesianGrid stroke="#C4C0B8" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12, fill: "#5E5A52" }}
          tickLine={false}
          axisLine={{ stroke: "#C4C0B8" }}
          minTickGap={24}
        />
        <YAxis
          tick={{ fontSize: 12, fill: "#5E5A52" }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={{
            borderRadius: "0.5rem",
            border: "1px solid #C4C0B8",
            boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
            fontSize: "0.875rem",
          }}
          formatter={(value: unknown) => [
            `${typeof value === "number" || typeof value === "string" ? value : 0} try-ons`,
            "Count",
          ]}
        />
        <Line
          type="monotone"
          dataKey="count"
          stroke="#1D1C17"
          strokeWidth={2}
          dot={{ r: 3, fill: "#1D1C17", strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#1D1C17" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
