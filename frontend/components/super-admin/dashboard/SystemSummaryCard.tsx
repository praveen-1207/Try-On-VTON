import { ShoppingBag, PackageCheck, AlertTriangle, PackageX, UploadCloud, Sparkles, Users } from "lucide-react";
import { LucideIcon } from "lucide-react";

interface SystemSummaryProps {
  totalDresses: number;
  availableStock: number;
  lowStock: number;
  outOfStock: number;
  todaysUploads: number;
  todaysTryOns: number;
  todaysCustomers: number;
}

interface SummaryItemProps {
  icon: LucideIcon;
  label: string;
  value: number;
}

function SummaryItem({ icon: Icon, label, value }: SummaryItemProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-card text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-sm font-medium text-foreground">{label}</p>
      </div>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}

export function SystemSummary({
  totalDresses,
  availableStock,
  lowStock,
  outOfStock,
  todaysUploads,
  todaysTryOns,
  todaysCustomers,
}: SystemSummaryProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">System Summary</h3>
        <p className="text-sm text-foreground/50">Today&apos;s platform snapshot</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <SummaryItem icon={ShoppingBag} label="Total Dresses" value={totalDresses} />
        <SummaryItem icon={PackageCheck} label="Available Stock" value={availableStock} />
        <SummaryItem icon={AlertTriangle} label="Low Stock" value={lowStock} />
        <SummaryItem icon={PackageX} label="Out Of Stock" value={outOfStock} />
        <SummaryItem icon={UploadCloud} label="Today&apos;s Uploads" value={todaysUploads} />
        <SummaryItem icon={Sparkles} label="Today&apos;s AI Try-Ons" value={todaysTryOns} />
        <SummaryItem icon={Users} label="Today&apos;s Customers" value={todaysCustomers} />
      </div>
    </div>
  );
}
