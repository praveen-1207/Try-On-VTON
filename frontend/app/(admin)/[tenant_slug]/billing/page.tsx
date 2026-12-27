import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect, notFound } from "next/navigation";
import { AdminBillingClient } from "@/components/admin/billing/AdminBillingClient";
import type { Tenant, PricingPlan } from "@/types";
import type { BillingEvent } from "@/types";

interface TenantWithPlan extends Tenant {
  pricing_plans: PricingPlan | null;
}

interface AdminBillingPageProps {
  params: Promise<{ tenant_slug: string }>;
}

export default async function AdminBillingPage({ params }: AdminBillingPageProps) {
  const { tenant_slug } = await params;

  const auth = await createClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) redirect("/auth/login?role=admin");

  const admin = createAdminClient();

  const { data: adminRow } = await admin
    .from("admins")
    .select("tenant_id, tenants!inner(id, name, slug)")
    .eq("id", user.id)
    .single();

  if (!adminRow) redirect("/auth/login?role=admin");

  const tenantInfo = adminRow.tenants as unknown as { id: string; name: string; slug: string };
  if (tenantInfo.slug !== tenant_slug) {
    notFound();
  }

  const [{ data: tenant }, { data: billingEvents }] = await Promise.all([
    admin
      .from("tenants")
      .select("*, pricing_plans(*)")
      .eq("id", adminRow.tenant_id)
      .single(),
    admin
      .from("billing_events")
      .select("*")
      .eq("tenant_id", adminRow.tenant_id)
      .order("created_at", { ascending: false })
      .limit(20)
      .returns<BillingEvent[]>(),
  ]);

  if (!tenant) redirect("/auth/login?role=admin");

  const typedTenant = tenant as TenantWithPlan;
  const typedBillingEvents = (billingEvents as BillingEvent[] | null) || [];

  return <AdminBillingClient tenant={typedTenant} billingEvents={typedBillingEvents} />;
}
