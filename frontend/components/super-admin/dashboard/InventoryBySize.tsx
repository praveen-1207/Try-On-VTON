import { EmptyState } from "./EmptyState";
import { Ruler } from "lucide-react";

export function InventoryBySize() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Inventory by Size</h3>
        <p className="text-sm text-foreground/50">Stock breakdown by size</p>
      </div>
      <EmptyState
        icon={Ruler}
        title="Size data unavailable"
        description="Size information is not stored in the current product schema."
      />
    </div>
  );
}
