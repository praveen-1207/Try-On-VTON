"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface TryOnTrendChartProps {
  sessions: { created_at: string; status: string }[];
}

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function getBucket(date: Date, period: string) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  switch (period) {
    case "daily":
      return {
        key: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        label: `${months[month]} ${day}`,
      };
    case "weekly": {
      const dayOfWeek = date.getUTCDay();
      const start = new Date(Date.UTC(year, month, day - dayOfWeek));
      return {
        key: `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}-${String(start.getUTCDate()).padStart(2, "0")}`,
        label: `Week of ${months[start.getUTCMonth()]} ${start.getUTCDate()}`,
      };
    }
    case "monthly":
      return {
        key: `${year}-${String(month + 1).padStart(2, "0")}`,
        label: `${months[month]} ${year}`,
      };
    default:
      return {
        key: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        label: `${months[month]} ${day}`,
      };
  }
}

function groupByPeriod(sessions: { created_at: string }[], period: string) {
  const groups = new Map<string, { label: string; value: number }>();

  for (const session of sessions) {
    const date = new Date(session.created_at);
    const bucket = getBucket(date, period);
    const existing = groups.get(bucket.key);
    if (existing) {
      existing.value += 1;
    } else {
      groups.set(bucket.key, { label: bucket.label, value: 1 });
    }
  }

  return Array.from(groups.values()).sort((a, b) => a.label.localeCompare(b.label));
}

const chartTabs = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

export function TryOnTrendChart({ sessions }: TryOnTrendChartProps) {
  const [period, setPeriod] = useState("daily");
  const chartData = useMemo(() => groupByPeriod(sessions, period), [sessions, period]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Try-On Trends</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground">No try-on activity yet.</p>
        ) : (
          <Tabs value={period} onValueChange={setPeriod}>
            <TabsList variant="line" className="mb-4">
              {chartTabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value={period}>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 16, bottom: 8, left: 0 }}
                >
                  <defs>
                    <linearGradient id="tryonFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#77561E" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#77561E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#1D1C17" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#1D1C17" }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #D2C4B5",
                      boxShadow: "0 4px 12px rgba(31,31,31,0.08)",
                      fontSize: "0.875rem",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#77561E"
                    strokeWidth={2.5}
                    fill="url(#tryonFill)"
                    dot={{ r: 3, fill: "#77561E", strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: "#77561E" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}
