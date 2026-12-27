import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { QuickActions } from "@/components/super-admin/dashboard/QuickActions";
import { DressUploadOverview, AIGenerationTrend } from "@/components/super-admin/dashboard/DashboardCharts";
import { RecentActivityTable } from "@/components/super-admin/dashboard/RecentActivityTable";
import { RecentNotifications } from "@/components/super-admin/dashboard/RecentNotifications";
import type { AuditLog, Product, SuperAdmin, Tenant, TryOnSession } from "@/types";

export default async function SuperAdminDashboardPage() {
  const admin = createAdminClient();

  const [
    { data: tenants },
    { data: analytics },
    { data: products },
    { data: sessions },
    { data: auditLogs },
    { data: superAdmins },
  ] = await Promise.all([
    admin.from("tenants").select("status, current_usage", { count: "exact" }),
    admin.from("global_analytics").select("*").order("date", { ascending: false }).limit(1).single(),
    admin.from("products").select("*").order("created_at", { ascending: false }).limit(1000),
    admin
      .from("tryon_sessions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
    admin.from("super_admins").select("id, full_name"),
  ]);

  const activeTenants = tenants?.filter((t) => t.status === "active").length || 0;
  const totalTryons = analytics?.total_tryons || 0;
  const mrr = analytics?.mrr || 0;

  const typedProducts = products as Product[] | null;
  const typedSessions = sessions as TryOnSession[] | null;
  const typedAuditLogs = auditLogs as AuditLog[] | null;
  const typedSuperAdmins = superAdmins as SuperAdmin[] | null;
  const typedTenants = tenants as unknown as Tenant[] | null;

  const tenantMap = new Map((typedTenants || []).map((t) => [t.id, t]));
  const superAdminMap = new Map((typedSuperAdmins || []).map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[32px] font-semibold">Platform Dashboard</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenants?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeTenants}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">MRR</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <CurrencyDisplay amount={mrr} sourceCurrency="USD" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Try-Ons This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTryons}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DressUploadOverview data={typedProducts || []} />
        </div>
        <div className="lg:col-span-1">
          <RecentNotifications
            auditLogs={typedAuditLogs || []}
            superAdminMap={superAdminMap}
            tenantMap={tenantMap}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AIGenerationTrend data={typedSessions || []} />
        </div>
        <div className="lg:col-span-1">
          <QuickActions />
        </div>
      </div>

      <RecentActivityTable
        auditLogs={typedAuditLogs || []}
        superAdminMap={superAdminMap}
        tenantMap={tenantMap}
      />
    </div>
  );
}
