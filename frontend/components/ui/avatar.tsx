import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Avatar({ className, children }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex size-9 items-center justify-center rounded-full bg-muted", className)}>{children}</div>;
}
export function AvatarFallback({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={className}>{children}</span>;
}
