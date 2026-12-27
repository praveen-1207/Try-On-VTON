"use client";

import * as React from "react";
import { format } from "date-fns";
import type { AuditLog, SuperAdmin, Tenant } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JsonValue } from "./JsonValue";

interface AuditLogDetailDialogProps {
  log: AuditLog;
  superAdminMap: Map<string, SuperAdmin>;
  tenantMap: Map<string, Tenant>;
}

function formatTitle(log: AuditLog): string {
  const resource = log.resource_type || "";
  const action = log.action || "";

  if (resource === "product" && action.includes("create")) return "Dress Uploaded";
  if (resource === "product" && action.includes("update")) return "Dress Updated";
  if (resource === "product" && action.includes("delete")) return "Dress Deleted";
  if (resource === "tryon_sessions" && action.includes("complete"))
    return "AI Try-On Completed";
  if (resource === "tryon_sessions" && action.includes("fail"))
    return "AI Try-On Failed";
  if (resource === "tenant" && action.includes("create")) return "Tenant Created";
  if (resource === "tenant" && action.includes("suspend")) return "Tenant Suspended";
  if (resource === "tenant") return "Tenant Updated";
  if (resource === "admin" && action.includes("create")) return "Admin Created";
  if (resource === "admin" && action.includes("delete")) return "Admin Removed";
  if (resource === "admin") return "Admin Updated";

  return action
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function statusForLog(log: AuditLog): {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
} {
  if (log.action?.toLowerCase().includes("fail")) {
    return { label: "Failed", variant: "destructive" };
  }
  if (log.action?.toLowerCase().includes("delete") || log.action?.toLowerCase().includes("suspend")) {
    return { label: "Warning", variant: "outline" };
  }
  if (log.actor_type === "system") {
    return { label: "System", variant: "secondary" };
  }
  return { label: "Success", variant: "default" };
}

export function AuditLogDetailDialog({
  log,
  superAdminMap,
  tenantMap,
}: AuditLogDetailDialogProps) {
  const date = log.created_at ? new Date(log.created_at) : new Date();
  const status = statusForLog(log);
  const actor = superAdminMap.get(log.actor_id);
  const tenant = log.tenant_id ? tenantMap.get(log.tenant_id) : null;

  const fields = [
    { label: "Activity", value: formatTitle(log) },
    { label: "Action", value: log.action || "-" },
    { label: "Resource Type", value: log.resource_type || "-" },
    { label: "Resource ID", value: log.resource_id || "-" },
    {
      label: "Performed By",
      value: actor?.full_name || log.actor_type,
    },
    { label: "Actor ID", value: log.actor_id },
    { label: "Actor Type", value: log.actor_type },
    { label: "Tenant", value: tenant?.name || "-" },
    { label: "Tenant ID", value: log.tenant_id || "-" },
    { label: "Date", value: format(date, "MMM d, yyyy") },
    { label: "Time", value: format(date, "h:mm:ss a") },
    { label: "IP Address", value: log.ip_address || "-" },
    { label: "User Agent", value: log.user_agent || "-" },
  ];

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:bg-accent/30 hover:text-primary"
          />
        }
      >
        View
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground">{formatTitle(log)}</DialogTitle>
          <DialogDescription>
            Audit log details for event on{" "}
            {format(date, "MMM d, yyyy 'at' h:mm a")}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-foreground/70">Status:</span>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>

          <div className="rounded-xl border border-border bg-background p-4">
            <dl className="grid grid-cols-[120px_1fr] gap-y-3 text-sm">
              {fields.map((field) => (
                <React.Fragment key={field.label}>
                  <dt className="font-medium text-foreground/70">{field.label}</dt>
                  <dd className="text-foreground">{field.value}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>

          {log.changes && Object.keys(log.changes).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-foreground">Changes</h4>
              <div className="rounded-xl border border-border bg-background p-4">
                <JsonValue value={log.changes} />
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
