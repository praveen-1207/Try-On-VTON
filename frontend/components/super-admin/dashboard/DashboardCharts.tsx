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
  AreaChart,
  Area,
} from "recharts";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EmptyState } from "./EmptyState";
import { Inbox } from "lucide-react";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getBucket(date: Date, period: string) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const dayOfWeek = date.getUTCDay();

  switch (period) {
    case "daily": {
      return {
        key: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        label: `${months[month]} ${day}`,
      };
    }
    case "weekly": {
      const start = new Date(Date.UTC(year, month, day - dayOfWeek));
      return {
        key: `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}-${String(start.getUTCDate()).padStart(2, "0")}`,
        label: `Week of ${months[start.getUTCMonth()]} ${start.getUTCDate()}`,
      };
    }
    case "monthly": {
      return {
        key: `${year}-${String(month + 1).padStart(2, "0")}`,
        label: `${months[month]} ${year}`,
      };
    }
    case "yearly": {
      return {
        key: String(year),
        label: String(year),
      };
    }
    default: {
      return {
        key: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        label: `${months[month]} ${day}`,
      };
    }
  }
}

function groupByPeriod(items: { created_at: string }[], period: string) {
  const groups = new Map<string, { label: string; value: number }>();

  for (const item of items) {
    const date = new Date(item.created_at);
    const bucket = getBucket(date, period);
    const existing = groups.get(bucket.key);
    if (existing) {
      existing.value += 1;
    } else {
      groups.set(bucket.key, { label: bucket.label, value: 1 });
    }
  }

  return Array.from(groups.values()).sort((a, b) =>
    a.label.localeCompare(b.label)
  );
}

interface ChartDataItem {
  created_at: string;
}

interface ChartCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

function ChartCard({ title, description, children }: ChartCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-foreground/50">{description}</p>
      </div>
      {children}
    </div>
  );
}

const chartTabs = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

interface DressUploadOverviewProps {
  data: ChartDataItem[];
}

export function DressUploadOverview({ data }: DressUploadOverviewProps) {
  const [period, setPeriod] = useState("daily");
  const chartData = useMemo(() => groupByPeriod(data, period), [data, period]);

  if (chartData.length === 0) {
    return (
      <ChartCard title="Dress Upload Overview" description="New dresses over time">
        <EmptyState
          icon={Inbox}
          title="No uploads yet"
          description="Dress uploads will appear here once products are added."
        />
      </ChartCard>
    );
  }

  return (
    <ChartCard title="Dress Upload Overview" description="New dresses over time">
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
            <BarChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
              <CartesianGrid stroke="#D2C4B5" strokeDasharray="3 3" vertical={false} />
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
              <Bar dataKey="value" fill="#77561E" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </TabsContent>
      </Tabs>
    </ChartCard>
  );
}

interface AIGenerationTrendProps {
  data: ChartDataItem[];
}

export function AIGenerationTrend({ data }: AIGenerationTrendProps) {
  const [period, setPeriod] = useState("daily");
  const chartData = useMemo(() => groupByPeriod(data, period), [data, period]);

  if (chartData.length === 0) {
    return (
      <ChartCard title="AI Generation Trend" description="AI try-ons over time">
        <EmptyState
          icon={Inbox}
          title="No AI try-ons yet"
          description="AI try-on activity will appear here once users start generating."
        />
      </ChartCard>
    );
  }

  return (
    <ChartCard title="AI Generation Trend" description="AI try-ons over time">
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
                <linearGradient id="aiFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#77561E" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#77561E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#D2C4B5" strokeDasharray="3 3" vertical={false} />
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
                fill="url(#aiFill)"
                dot={{ r: 3, fill: "#77561E", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#77561E" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </TabsContent>
      </Tabs>
    </ChartCard>
  );
}
