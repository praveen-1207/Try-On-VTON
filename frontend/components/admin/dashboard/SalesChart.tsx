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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format, parseISO } from "date-fns";

import type { TryOnSession } from "@/types";

interface SalesChartProps {
  sessions: TryOnSession[];
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Period = "daily" | "weekly" | "monthly";

function groupByPeriod(sessions: TryOnSession[], period: Period) {
  const groups = new Map<string, { label: string; tryons: number }>();

  for (const session of sessions) {
    const date = parseISO(session.created_at);
    let key: string;
    let label: string;

    switch (period) {
      case "daily":
        key = format(date, "yyyy-MM-dd");
        label = format(date, "MMM d");
        break;
      case "weekly": {
        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();
        const dayOfWeek = date.getDay();
        const start = new Date(year, month, day - dayOfWeek);
        key = format(start, "yyyy-MM-dd");
        label = `Week of ${months[start.getMonth()]} ${start.getDate()}`;
        break;
      }
      case "monthly":
        key = format(date, "yyyy-MM");
        label = months[date.getMonth()] + " " + date.getFullYear();
        break;
      default:
        key = format(date, "yyyy-MM-dd");
        label = format(date, "MMM d");
    }

    const existing = groups.get(key);
    if (existing) {
      existing.tryons += 1;
    } else {
      groups.set(key, { label, tryons: 1 });
    }
  }

  return Array.from(groups.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, value]) => value);
}

export function SalesChart({ sessions }: SalesChartProps) {
  const [period, setPeriod] = useState<Period>("daily");
  const [metric, setMetric] = useState<"tryons" | "orders">("tryons");

  const chartData = useMemo(() => groupByPeriod(sessions, period), [sessions, period]);
  const isEmpty = chartData.length === 0;

  const primaryColor = "#77561E";
  const gradientId = "tryonsFill";
  const valueKey = metric === "orders" ? "tryons" : "tryons";
  const chartTitle = metric === "orders" ? "Order Trends" : "Try-On Trends";
  const chartSubtitle = metric === "orders" ? "Orders over time" : "Try-on sessions over time";

  return (
    <Card className="col-span-1 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm lg:col-span-2">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg">{chartTitle}</CardTitle>
          <CardDescription>{chartSubtitle}</CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={metric} onValueChange={(v) => setMetric(v as typeof metric)}>
            <TabsList variant="line">
              <TabsTrigger value="tryons">Try-Ons</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <TabsList variant="line">
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <div className="flex h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30">
            <p className="text-sm text-muted-foreground">No data available yet.</p>
          </div>
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={primaryColor} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={primaryColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="currentColor" strokeOpacity={0.1} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  stroke="currentColor"
                  strokeOpacity={0.5}
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  stroke="currentColor"
                  strokeOpacity={0.5}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                    boxShadow: "0 8px 24px rgba(31,31,31,0.08)",
                  }}
                  labelStyle={{ color: "var(--foreground)" }}
                  itemStyle={{ color: "var(--foreground)" }}
                />
                <Area
                  type="monotone"
                  dataKey={valueKey}
                  stroke={primaryColor}
                  strokeWidth={2.5}
                  fill={`url(#${gradientId})`}
                  activeDot={{ r: 5, fill: primaryColor }}
                  dot={{ r: 3, fill: primaryColor, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
