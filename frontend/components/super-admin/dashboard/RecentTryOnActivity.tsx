import type { Product, TryOnSession } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "./EmptyState";
import { Sparkles } from "lucide-react";
import Link from "next/link";

interface RecentTryOnActivityProps {
  sessions: TryOnSession[];
  productMap: Map<string, Product>;
}

function statusVariant(
  status: string
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "completed":
      return "default";
    case "failed":
      return "destructive";
    case "pending":
    case "processing":
    default:
      return "secondary";
  }
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function RecentTryOnActivity({
  sessions,
  productMap,
}: RecentTryOnActivityProps) {
  if (sessions.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 transition-all">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">Recent Try-On Activity</h3>
          <p className="text-sm text-foreground/50">Latest AI generations</p>
        </div>
        <EmptyState
          icon={Sparkles}
          title="No try-on activity"
          description="Recent AI try-ons will appear here once users generate."
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Recent Try-On Activity</h3>
        <p className="text-sm text-foreground/50">Latest AI generations</p>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => {
          const customerName =
            (session.user_metadata && typeof session.user_metadata === "object" &&
              (session.user_metadata as Record<string, unknown>).name) ||
            "Guest";
          const dress = productMap.get(session.product_id);
          const dressName = dress?.name || "Unknown Dress";

          return (
            <div key={session.id} className="flex items-start gap-3">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-accent text-xs font-medium text-primary">
                  {getInitials(String(customerName))}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">
                    {String(customerName)}
                  </p>
                  <Badge variant={statusVariant(session.status)}>
                    {session.status}
                  </Badge>
                </div>
                <p className="text-xs text-foreground/70">Dress: {dressName}</p>
                <p className="text-xs text-foreground/50">
                  {formatDistanceToNow(new Date(session.created_at), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <Link
          href="/analytics"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-full border-border text-foreground/70 hover:text-foreground"
          )}
        >
          View All
        </Link>
      </div>
    </div>
  );
}
