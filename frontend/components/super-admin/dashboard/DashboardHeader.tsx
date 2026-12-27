"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";

const rangeOptions = [
  { value: "today", label: "Today" },
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
  { value: "year", label: "This Year" },
  { value: "all", label: "All Time" },
];

interface DashboardHeaderProps {
  userName: string | null;
}

export function DashboardHeader({ userName }: DashboardHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentRange = searchParams.get("range") || "30";
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && search.trim()) {
      router.push(`/audit-logs?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const firstName = userName?.split(" ")[0] || "Admin";
  const initials = firstName.charAt(0).toUpperCase() || "A";

  const handleRangeChange = (value: string | null) => {
    if (!value) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", value);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Analytics Dashboard
        </h1>
        <p className="text-sm text-foreground/50">
          Welcome back, {firstName}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <Input
            type="search"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearch}
            className="h-9 w-44 border-border bg-card pl-9 md:w-64"
          />
        </div>

        <Select value={currentRange} onValueChange={handleRangeChange}>
          <SelectTrigger className="h-9 w-40 border-border bg-card">
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            {rangeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Link
          href="/audit-logs"
          className={cn(
            buttonVariants({ variant: "outline", size: "icon" }),
            "h-9 w-9 border-border bg-card text-foreground/70 hover:text-foreground"
          )}
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </Link>

        <Avatar className="h-9 w-9 border border-border">
          <AvatarFallback className="bg-accent text-xs font-medium text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
