"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Building2, BarChart3, CreditCard, Shield, Settings } from "lucide-react";
import { LogoutButton } from "@/components/shared/LogoutButton";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tenants", label: "Tenants", icon: Building2 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/audit-logs", label: "Audit Logs", icon: Shield },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function SuperAdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex h-screen w-56 flex-col border-r border-border bg-muted p-4">
      <div className="mb-8 px-1">
        <Link href="/dashboard" className="font-heading text-xl font-semibold text-foreground">
          TryIt Super Admin
        </Link>
      </div>
      <ul className="flex-1 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname?.startsWith(link.href) ?? false;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-full px-3 py-2.5 text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-border pt-4">
        <LogoutButton className="w-full justify-start gap-3 rounded-full px-3 text-sm font-medium text-foreground hover:bg-accent hover:text-foreground" />
      </div>
    </nav>
  );
}
