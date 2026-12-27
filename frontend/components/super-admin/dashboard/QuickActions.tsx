import Link from "next/link";
import { Plus, Building2, BarChart3, Shield } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const actions = [
  {
    label: "Create Tenant",
    href: "/tenants/new",
    icon: Plus,
  },
  {
    label: "Manage Tenants",
    href: "/tenants",
    icon: Building2,
  },
  {
    label: "View Analytics",
    href: "/analytics",
    icon: BarChart3,
  },
  {
    label: "View Audit Logs",
    href: "/audit-logs",
    icon: Shield,
  },
];

export function QuickActions() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Quick Actions</h3>
        <p className="text-sm text-foreground/50">Frequently used shortcuts</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href + action.label}
              href={action.href}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-auto flex-col items-start gap-2 border-border bg-card p-4 text-left hover:bg-background"
              )}
            >
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
