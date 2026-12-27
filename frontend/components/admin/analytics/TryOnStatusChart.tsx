"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TryOnStatusChartProps {
  completed: number;
  failed: number;
  pending: number;
  processing: number;
}

export function TryOnStatusChart({
  completed,
  failed,
  pending,
  processing,
}: TryOnStatusChartProps) {
  const data = [
    { name: "Completed", value: completed, color: "#77561E" },
    { name: "Failed", value: failed, color: "#ef4444" },
    { name: "Pending", value: pending, color: "#f59e0b" },
    { name: "Processing", value: processing, color: "#3b82f6" },
  ].filter((d) => d.value > 0);

  const total = completed + failed + pending + processing;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Try-On Status Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <p className="text-sm text-muted-foreground">No try-on data available.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={60}
                paddingAngle={4}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #D2C4B5",
                  boxShadow: "0 4px 12px rgba(31,31,31,0.08)",
                  fontSize: "0.875rem",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
