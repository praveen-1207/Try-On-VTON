"use client";

import { useSyncExternalStore } from "react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTheme } from "next-themes";
import { Search, Bell, MessageSquare, Sun, Moon, User, Settings, LogOut } from "lucide-react";

interface DashboardHeaderProps {
  tenantName: string;
  userEmail?: string;
  userName?: string;
  userRole?: string;
  notificationCount?: number;
  messageCount?: number;
}

export function DashboardHeader({
  tenantName,
  userEmail,
  userName,
  userRole,
  notificationCount = 0,
  messageCount = 0,
}: DashboardHeaderProps) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const { theme, setTheme } = useTheme();

  const now = new Date();
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-border/60 bg-card/80 p-6 backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="space-y-1">
        <h1 className="font-heading text-[32px] font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">
          {greeting}, {userName?.split(" ")[0] || "Admin"}. Welcome back to {tenantName}.
        </p>
        <p className="text-xs font-medium text-muted-foreground/70">
          {format(now, "EEEE, MMMM do, yyyy")} · {format(now, "h:mm a")}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products, orders, staff..."
            className="w-full rounded-xl border-border/60 bg-background pl-9 sm:w-64"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="relative rounded-xl border-border/60">
            <Bell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                {notificationCount}
              </span>
            )}
          </Button>

          <Button variant="outline" size="icon" className="relative rounded-xl border-border/60">
            <MessageSquare className="h-5 w-5" />
            {messageCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {messageCount}
              </span>
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="rounded-xl border-border/60"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {mounted && theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger>
              <div className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-muted">
                <Avatar className="h-9 w-9 border border-border/60">
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {userName?.charAt(0).toUpperCase() || userEmail?.charAt(0).toUpperCase() || "A"}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden text-left md:block">
                  <p className="text-sm font-medium leading-none">{userName || "Admin"}</p>
                  <p className="text-xs text-muted-foreground">{userRole || "Administrator"}</p>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer">
                <User className="mr-2 h-4 w-4" /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" /> Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
