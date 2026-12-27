"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface BranchPoint {
  name: string;
  count: number;
}

interface BranchComparisonChartProps {
  data: BranchPoint[];
}

export function BranchComparisonChart({ data }: BranchComparisonChartProps) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: -8 }}>
        <CartesianGrid stroke="#C4C0B8" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 12, fill: "#5E5A52" }}
          tickLine={false}
          axisLine={{ stroke: "#C4C0B8" }}
          interval={0}
          angle={data.length > 4 ? 30 : 0}
          textAnchor={data.length > 4 ? "start" : "middle"}
          height={data.length > 4 ? 60 : 30}
        />
        <YAxis
          tick={{ fontSize: 12, fill: "#5E5A52" }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip
          cursor={{ fill: "#E0DCD4" }}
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
        <Bar dataKey="count" fill="#1D1C17" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
