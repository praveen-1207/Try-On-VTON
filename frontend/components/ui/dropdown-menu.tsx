"use client";

import type { ReactNode } from "react";

export function DropdownMenu({ children }: { children: ReactNode }) {
  return <div className="relative">{children}</div>;
}
export function DropdownMenuTrigger({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
export function DropdownMenuContent({
  children,
  className,
  align,
}: {
  children: ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
}) {
  return <div className={className}>{children}</div>;
}
export function DropdownMenuItem({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return <button type="button" className={className} onClick={onClick}>{children}</button>;
}
export function DropdownMenuLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <hr className={className} />;
}
