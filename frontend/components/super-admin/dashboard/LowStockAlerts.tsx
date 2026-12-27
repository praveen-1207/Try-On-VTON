import { EmptyState } from "./EmptyState";
import { AlertTriangle } from "lucide-react";

export function LowStockAlerts() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Low Stock Alerts</h3>
        <p className="text-sm text-foreground/50">Dresses running low on stock</p>
      </div>
      <EmptyState
        icon={AlertTriangle}
        title="No low stock alerts"
        description="Stock quantities are not tracked, so low stock alerts cannot be generated."
      />
    </div>
  );
}
