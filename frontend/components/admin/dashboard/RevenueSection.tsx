"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format, parseISO } from "date-fns";
import { getCurrencySymbol } from "@/lib/currency";

import type { TenantAnalytics } from "@/types";

interface RevenueSectionProps {
  analytics: TenantAnalytics[];
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Period = "daily" | "weekly" | "monthly";

function groupByPeriod(analytics: TenantAnalytics[], period: Period) {
  const groups = new Map<string, { label: string; revenue: number }>();

  for (const item of analytics) {
    const date = parseISO(item.date);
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
      existing.revenue += item.revenue_impact || 0;
    } else {
      groups.set(key, { label, revenue: item.revenue_impact || 0 });
    }
  }

  return Array.from(groups.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, value]) => value);
}

export function RevenueSection({ analytics }: RevenueSectionProps) {
  const [period, setPeriod] = useState<Period>("daily");
  const chartData = useMemo(() => groupByPeriod(analytics, period), [analytics, period]);
  const isEmpty = chartData.length === 0;
  const symbol = getCurrencySymbol("USD");

  return (
    <Card className="rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg">Revenue Trends</CardTitle>
          <CardDescription>Revenue impact over time</CardDescription>
        </div>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
          <TabsList variant="line">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <div className="flex h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30">
            <p className="text-sm text-muted-foreground">No revenue data available yet.</p>
          </div>
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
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
                  stroke="currentColor"
                  strokeOpacity={0.5}
                  tickFormatter={(value: number) => `${symbol}${value}`}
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
                  formatter={(value) => [`${symbol}${Number(value).toFixed(2)}`, "Revenue"]}
                />
                <Bar
                  dataKey="revenue"
                  fill="var(--primary)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
