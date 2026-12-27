"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  BarChart3,
  Users,
  CreditCard,
  Settings,
  ExternalLink,
} from "lucide-react";
import { LogoutButton } from "@/components/shared/LogoutButton";

export function AdminNav({
  tenantName,
  tenantSlug,
}: {
  tenantName: string;
  tenantSlug: string;
}) {
  const pathname = usePathname();

  const links = [
    { href: `/${tenantSlug}/dashboard`, label: "Dashboard", icon: LayoutDashboard },
    { href: `/${tenantSlug}/products`, label: "Products", icon: Package },
    { href: `/${tenantSlug}/analytics`, label: "Analytics", icon: BarChart3 },
    { href: `/${tenantSlug}/team`, label: "Team", icon: Users },
    { href: `/${tenantSlug}/billing`, label: "Billing", icon: CreditCard },
    { href: `/${tenantSlug}/settings`, label: "Settings", icon: Settings },
  ];

  const storeUrl = `${process.env.NEXT_PUBLIC_APP_URL || ""}/store/${tenantSlug}`;

  return (
    <nav className="w-52 border-r border-border bg-muted min-h-screen p-4 flex flex-col">
      <div className="mb-6 px-2">
        <Link href={`/${tenantSlug}/dashboard`} className="font-heading text-xl font-semibold">
          {tenantName}
        </Link>
        <p className="text-xs font-bold text-muted-foreground mt-1">Merchant admin portal</p>
      </div>
      <ul className="space-y-0.5 flex-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname?.startsWith(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-full px-2.5 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 pt-3 border-t px-0.5">
        <a
          href={storeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-2.5 rounded-full px-2.5 py-2 text-sm font-medium transition-colors",
            "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          View store
        </a>
        <LogoutButton className="gap-2.5 px-2.5 rounded-full" />
      </div>
    </nav>
  );
}
