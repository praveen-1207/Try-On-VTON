import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { SettingsClient } from "@/components/admin/settings/SettingsClient";
import type { Tenant, PricingPlan, Admin } from "@/types";
import type { BillingEvent } from "@/types";

interface TenantWithPlan extends Tenant {
  pricing_plans: PricingPlan | null;
}

async function getSettings() {
  const auth = await createClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) redirect("/auth/login?role=admin");

  const admin = createAdminClient();
  const { data: adminRow } = await admin
    .from("admins")
    .select("tenant_id, role")
    .eq("id", user.id)
    .single();
  if (!adminRow) redirect("/auth/login?role=admin");

  const [tenantResult, teamResult, billingResult] = await Promise.all([
    admin
      .from("tenants")
      .select("*, pricing_plans(*)")
      .eq("id", adminRow.tenant_id)
      .single(),
    admin
      .from("admins")
      .select("id, email, full_name, role, is_primary_owner, is_active, created_at")
      .eq("tenant_id", adminRow.tenant_id)
      .order("created_at", { ascending: false })
      .returns<Admin[]>(),
    admin
      .from("billing_events")
      .select("*")
      .eq("tenant_id", adminRow.tenant_id)
      .order("created_at", { ascending: false })
      .limit(10)
      .returns<BillingEvent[]>(),
  ]);

  const tenant = tenantResult.data as TenantWithPlan | null;

  return {
    tenant,
    team: teamResult.data || [],
    billingEvents: billingResult.data || [],
    adminRole: adminRow.role,
  };
}

export default async function TenantSettingsPage() {
  const { tenant, team, billingEvents, adminRole } = await getSettings();
  if (!tenant) redirect("/auth/login?role=admin");

  const usage = (tenant.current_usage as Record<string, number>) || {};
  const limits = (tenant.usage_limits as Record<string, number>) || {};
  const settings = (tenant.settings as Record<string, unknown>) || {};
  const logoUrl = String(settings.logo_url || "");
  const brandColor = String(settings.brand_color || "#000000");

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-[32px] font-semibold">Settings</h1>
      <SettingsClient
        tenant={tenant}
        team={team}
        billingEvents={billingEvents}
        adminRole={adminRole}
        logoUrl={logoUrl}
        brandColor={brandColor}
        usage={usage}
        limits={limits}
        settings={settings}
      />
    </div>
  );
}
