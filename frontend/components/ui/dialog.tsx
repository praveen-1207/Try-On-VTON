"use client";

import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

export function Dialog({ children }: { children: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  return <>{children}</>;
}
export function DialogContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
export function DialogHeader({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`space-y-2 ${className ?? ""}`}>{children}</div>;
}
export function DialogTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-heading text-lg font-semibold ${className ?? ""}`}>{children}</h2>;
}
export function DialogDescription({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}
export function DialogTrigger({
  children,
  render,
}: {
  children: ReactNode;
  render?: ReactElement;
}) {
  if (render && isValidElement(render)) {
    return cloneElement(render, undefined, children);
  }
  return <>{children}</>;
}
export function DialogFooter({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
