import type { AuditLog, SuperAdmin, Tenant } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { EmptyState } from "./EmptyState";
import { Bell } from "lucide-react";

interface RecentNotificationsProps {
  auditLogs: AuditLog[];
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
  if (resource === "tenant") return "Tenant Updated";

  return action
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatModule(log: AuditLog, tenantMap: Map<string, Tenant>): string {
  const resource = log.resource_type
    ? log.resource_type
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : "Platform";
  const tenant = log.tenant_id ? tenantMap.get(log.tenant_id) : null;
  return tenant?.name ? `${resource} · ${tenant.name}` : resource;
}

function getActorName(log: AuditLog, map: Map<string, SuperAdmin>): string {
  const admin = map.get(log.actor_id);
  if (admin?.full_name) return admin.full_name;
  if (log.actor_type === "system") return "System";
  return log.actor_type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function RecentNotifications({
  auditLogs,
  superAdminMap,
  tenantMap,
}: RecentNotificationsProps) {
  if (auditLogs.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 transition-all">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">Recent Notifications</h3>
          <p className="text-sm text-foreground/50">Latest platform events</p>
        </div>
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="Recent notifications will appear here as activity occurs."
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Recent Notifications</h3>
        <p className="text-sm text-foreground/50">Latest platform events</p>
      </div>

      <div className="space-y-4">
        {auditLogs.slice(0, 5).map((log) => (
          <div key={log.id} className="flex items-start gap-3">
            <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
            <div className="flex-1 space-y-0.5">
              <p className="text-sm font-medium text-foreground">{formatTitle(log)}</p>
              <p className="text-xs text-foreground/70">
                {getActorName(log, superAdminMap)} · {formatModule(log, tenantMap)}
              </p>
              <p className="text-xs text-foreground/50">
                {formatDistanceToNow(new Date(log.created_at), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
