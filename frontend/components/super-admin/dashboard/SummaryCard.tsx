import { LucideIcon } from "lucide-react";

interface SummaryCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  trend?: string;
}

export function SummaryCard({ title, value, description, trend }: SummaryCardProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <p className="text-xs font-bold text-muted-foreground">{title}</p>
      <p className="font-heading text-[32px] font-semibold tabular-nums break-words">{value}</p>
      <p className="text-xs font-bold text-muted-foreground">{description}</p>
      {trend && <p className="text-xs font-bold text-primary">{trend}</p>}
    </div>
  );
}
