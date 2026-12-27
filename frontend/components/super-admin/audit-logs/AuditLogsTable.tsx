"use client";

import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import type { AuditLog, SuperAdmin, Tenant } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/super-admin/dashboard/EmptyState";
import { AuditLogDetailDialog } from "@/components/super-admin/dashboard/AuditLogDetailDialog";
import { Search, FileText, ShieldAlert } from "lucide-react";

interface AuditLogsTableProps {
  auditLogs: AuditLog[];
  superAdminMap: Map<string, SuperAdmin>;
  tenantMap: Map<string, Tenant>;
  initialSearch?: string;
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

const resourceOptions = [
  { value: "all", label: "All Resources" },
  { value: "product", label: "Dress" },
  { value: "tenant", label: "Tenant" },
  { value: "admin", label: "Admin" },
  { value: "tryon_sessions", label: "Try-On" },
  { value: "system", label: "System" },
];

const actionOptions = [
  { value: "all", label: "All Actions" },
  { value: "create", label: "Create" },
  { value: "update", label: "Update" },
  { value: "delete", label: "Delete" },
  { value: "suspend", label: "Suspend" },
  { value: "login", label: "Login" },
  { value: "complete", label: "Complete" },
  { value: "fail", label: "Fail" },
];

export function AuditLogsTable({
  auditLogs,
  superAdminMap,
  tenantMap,
  initialSearch = "",
}: AuditLogsTableProps) {
  const [search, setSearch] = useState(initialSearch);
  const [resourceFilter, setResourceFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const title = formatTitle(log).toLowerCase();
      const actor = getActorName(log, superAdminMap).toLowerCase();
      const moduleName = formatModule(log, tenantMap).toLowerCase();
      const matchesSearch =
        !term ||
        title.includes(term) ||
        actor.includes(term) ||
        moduleName.includes(term) ||
        log.action?.toLowerCase().includes(term) ||
        log.resource_type?.toLowerCase().includes(term);

      const matchesResource =
        resourceFilter === "all" ||
        log.resource_type === resourceFilter ||
        (resourceFilter === "system" && log.actor_type === "system");

      const matchesAction =
        actionFilter === "all" ||
        log.action?.toLowerCase().includes(actionFilter.toLowerCase());

      return matchesSearch && matchesResource && matchesAction;
    });
  }, [auditLogs, search, resourceFilter, actionFilter, superAdminMap, tenantMap]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const start = (page - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Audit Logs</h2>
            <p className="text-sm text-foreground/50">
              Track every platform event and action performed by admins and the system.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground/70">
            <ShieldAlert className="h-4 w-4 text-primary" />
            {filtered.length} entries
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
            <Input
              type="search"
              placeholder="Search activity, actor, module..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full border-border bg-card pl-9"
            />
          </div>
          <Select
            value={resourceFilter}
            onValueChange={(value) => {
              setResourceFilter(value || "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full border-border bg-card">
              <SelectValue placeholder="Resource" />
            </SelectTrigger>
            <SelectContent>
              {resourceOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={actionFilter}
            onValueChange={(value) => {
              setActionFilter(value || "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full border-border bg-card">
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              {actionOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <Table>
          <TableHeader className="bg-background">
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-foreground/70">Activity</TableHead>
              <TableHead className="text-foreground/70">Performed By</TableHead>
              <TableHead className="text-foreground/70">Module</TableHead>
              <TableHead className="text-foreground/70">Date</TableHead>
              <TableHead className="text-foreground/70">Time</TableHead>
              <TableHead className="text-foreground/70">Status</TableHead>
              <TableHead className="text-right text-foreground/70">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow className="border-border">
                <TableCell colSpan={7} className="p-0">
                  <EmptyState
                    icon={FileText}
                    title="No audit logs found"
                    description="Audit logs will appear here once platform events are recorded."
                  />
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((log) => {
                const date = log.created_at ? parseISO(log.created_at) : new Date();
                const status = statusForLog(log);
                return (
                  <TableRow key={log.id} className="border-border">
                    <TableCell className="font-medium text-foreground">
                      {formatTitle(log)}
                    </TableCell>
                    <TableCell className="text-foreground/70">
                      {getActorName(log, superAdminMap)}
                    </TableCell>
                    <TableCell className="text-foreground/70">
                      {formatModule(log, tenantMap)}
                    </TableCell>
                    <TableCell className="text-foreground/70">
                      {format(date, "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-foreground/70">
                      {format(date, "h:mm a")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <AuditLogDetailDialog
                        log={log}
                        superAdminMap={superAdminMap}
                        tenantMap={tenantMap}
                      />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {filtered.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-foreground/50">
            Showing {start + 1}-{Math.min(start + pageSize, filtered.length)} of{" "}
            {filtered.length}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="border-border bg-card"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="border-border bg-card"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
