"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Sparkline } from "./Sparkline";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: number;
  icon: React.ReactNode;
  data?: number[];
  trend?: "up" | "down" | "neutral";
  className?: string;
  loading?: boolean;
  isCurrency?: boolean;
  currencySource?: string;
}

export function KpiCard({ title, value, subtitle, change, icon, data, trend, className, loading, isCurrency, currencySource }: KpiCardProps) {
  const trendDirection = trend ?? (change && change > 0 ? "up" : change && change < 0 ? "down" : "neutral");
  const TrendIcon = trendDirection === "up" ? TrendingUp : trendDirection === "down" ? TrendingDown : Minus;
  const trendColor = trendDirection === "up" ? "text-emerald-600" : trendDirection === "down" ? "text-rose-600" : "text-muted-foreground";

  const valueContent = isCurrency ? (
    <CurrencyDisplay amount={typeof value === "number" ? value : undefined} sourceCurrency={currencySource} />
  ) : (
    value
  );

  if (loading) {
    return (
      <Card className={cn("overflow-hidden rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm", className)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-8 w-20 animate-pulse rounded bg-muted" />
              <div className="h-3 w-32 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-10 w-10 animate-pulse rounded-xl bg-muted" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5",
        className
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="font-heading text-[32px] font-semibold">{valueContent}</div>
            {(subtitle || change !== undefined) && (
              <div className="flex items-center gap-2 text-xs">
                {change !== undefined && (
                  <span className={cn("flex items-center gap-0.5 font-medium", trendColor)}>
                    <TrendIcon className="h-3 w-3" />
                    {Math.abs(change)}%
                  </span>
                )}
                {subtitle && <span className="text-muted-foreground">{subtitle}</span>}
              </div>
            )}
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            {icon}
          </div>
        </div>
        {data && data.length > 0 && (
          <div className="mt-4">
            <Sparkline data={data} color={trendDirection === "down" ? "#a53a3a" : "#77561E"} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
