import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { AuditLog, Tenant, SuperAdmin } from "@/types";
import { AuditLogsTable } from "@/components/super-admin/audit-logs/AuditLogsTable";

export default async function SuperAdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) || {};
  const initialSearch = typeof params.search === "string" ? params.search : "";

  const auth = await createClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) redirect("/auth/login?role=super-admin");

  const admin = createAdminClient();

  const [
    { data: auditLogs = [] },
    { data: tenants = [] },
    { data: superAdmins = [] },
  ] = await Promise.all([
    admin
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    admin.from("tenants").select("id, name, slug"),
    admin.from("super_admins").select("id, full_name"),
  ]);

  const typedAuditLogs = auditLogs as AuditLog[];
  const typedTenants = tenants as Tenant[];
  const typedSuperAdmins = superAdmins as SuperAdmin[];

  const tenantMap = new Map(typedTenants.map((t) => [t.id, t]));
  const superAdminMap = new Map(typedSuperAdmins.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Audit Logs
        </h1>
        <p className="text-sm text-foreground/50">
          Review every action taken across the platform.
        </p>
      </div>

      <AuditLogsTable
        auditLogs={typedAuditLogs}
        superAdminMap={superAdminMap}
        tenantMap={tenantMap}
        initialSearch={initialSearch}
      />
    </div>
  );
}
