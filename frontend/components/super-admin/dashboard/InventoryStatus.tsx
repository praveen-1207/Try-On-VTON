"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { EmptyState } from "./EmptyState";
import { Inbox } from "lucide-react";

interface InventoryStatusProps {
  total: number;
  available: number;
  outOfStock: number;
  lowStock: number;
}

const colors = ["#77561E", "#B08A5B", "#ECE8E0"];

export function InventoryStatus({
  total,
  available,
  outOfStock,
  lowStock,
}: InventoryStatusProps) {
  const data = [
    { name: "Available", value: available },
    { name: "Out Of Stock", value: outOfStock },
    { name: "Low Stock", value: lowStock },
  ];

  if (total === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 transition-all">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">Inventory Status</h3>
          <p className="text-sm text-foreground/50">Availability breakdown</p>
        </div>
        <EmptyState
          icon={Inbox}
          title="No inventory"
          description="Inventory status will appear once dresses are added."
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Inventory Status</h3>
        <p className="text-sm text-foreground/50">Availability breakdown</p>
      </div>
      <div className="relative">
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${entry.name}`}
                  fill={colors[index % colors.length]}
                />
              ))}
            </Pie>
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              formatter={(value) => (
                <span className="text-xs text-foreground/70">{value}</span>
              )}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #D2C4B5",
                boxShadow: "0 4px 12px rgba(31,31,31,0.08)",
                fontSize: "0.875rem",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold text-foreground">{total}</span>
          <span className="text-xs text-foreground/50">Total Dresses</span>
        </div>
      </div>
    </div>
  );
}
