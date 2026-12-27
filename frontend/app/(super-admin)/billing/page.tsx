import { createAdminClient } from "@/lib/supabase/admin";
import { SuperAdminBillingClient } from "@/components/super-admin/billing/SuperAdminBillingClient";
import type { Tenant } from "@/types";
import type { BillingEvent } from "@/types";

interface TenantWithPlan extends Tenant {
  pricing_plans: {
    id: string;
    name: string;
    slug: string;
    features: Record<string, unknown>;
    currency: string;
  } | null;
}

interface Invoice {
  tenant: TenantWithPlan;
  usage: number;
  rate: number;
  amount: number;
  currency: string;
  status: "unpaid" | "paid" | "no_invoice";
}

function getNumberFeature(
  features: Record<string, unknown> | undefined,
  key: string
): number {
  if (!features) return 0;
  const value = features[key];
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  return 0;
}

function getUsageValue(
  usage: Record<string, unknown> | undefined,
  key: string
): number {
  if (!usage) return 0;
  const value = usage[key];
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  return 0;
}

export default async function SuperAdminBillingPage() {
  const admin = createAdminClient();

  const { data: tenants } = await admin
    .from("tenants")
    .select("*, pricing_plans(id, name, slug, features, currency)")
    .order("name")
    .returns<TenantWithPlan[]>();

  const { data: billingEvents } = await admin
    .from("billing_events")
    .select("*")
    .in("event_type", ["invoice_generated", "payment_succeeded"])
    .order("created_at", { ascending: false })
    .returns<BillingEvent[]>();

  const eventsByTenant = new Map<string, BillingEvent[]>();
  for (const event of billingEvents || []) {
    if (!eventsByTenant.has(event.tenant_id)) {
      eventsByTenant.set(event.tenant_id, []);
    }
    eventsByTenant.get(event.tenant_id)!.push(event);
  }

  const invoices: Invoice[] = (tenants || []).map((tenant) => {
    const usage = getUsageValue(tenant.current_usage, "tryons_this_month");
    const rate = getNumberFeature(
      tenant.pricing_plans?.features,
      "overage_per_tryon"
    );
    const amount = usage * rate;
    const currency = tenant.pricing_plans?.currency || "USD";

    const events = eventsByTenant.get(tenant.id) || [];
    const lastInvoice = events.find((e) => e.event_type === "invoice_generated");
    const lastPayment = events.find((e) => e.event_type === "payment_succeeded");

    let status: "unpaid" | "paid" | "no_invoice" = "no_invoice";
    if (
      lastPayment &&
      (!lastInvoice ||
        new Date(lastPayment.created_at) >= new Date(lastInvoice.created_at))
    ) {
      status = "paid";
    } else if (lastInvoice) {
      status = "unpaid";
    }

    return {
      tenant,
      usage,
      rate,
      amount,
      currency,
      status,
    };
  });

  return <SuperAdminBillingClient invoices={invoices} />;
}
