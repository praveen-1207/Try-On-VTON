import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import type { Product, TryOnSession, TenantAnalytics } from "@/types";
import { DashboardSkeleton } from "@/components/admin/dashboard/DashboardSkeleton";
import { SalesChart } from "@/components/admin/dashboard/SalesChart";
import { RevenueSection } from "@/components/admin/dashboard/RevenueSection";
import { CatalogTable } from "@/components/admin/dashboard/CatalogTable";
import Link from "next/link";
import { Plus } from "lucide-react";
import { subDays } from "date-fns";

interface AdminDashboardPageProps {
  params: Promise<{ tenant_slug: string }>;
}

export default async function AdminDashboardPage({ params }: AdminDashboardPageProps) {
  const { tenant_slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login?role=admin");

  const { data: admin } = await supabase
    .from("admins")
    .select(
      "tenant_id, role, full_name, email, tenants!inner(id, name, slug, current_usage, usage_limits, plan_id, pricing_plans(name, price_monthly))"
    )
    .eq("id", user.id)
    .single();

  if (!admin) redirect("/auth/login?role=admin");

  const tenant = admin.tenants as unknown as {
    id: string;
    name: string;
    slug: string;
    current_usage: Record<string, number>;
    usage_limits: Record<string, number>;
    plan_id: string | null;
    pricing_plans: { name: string; price_monthly: number } | null;
  };

  if (!tenant.slug) {
    redirect("/auth/login?role=admin");
  }

  if (tenant.slug !== tenant_slug) {
    redirect(`/${tenant.slug}/dashboard`);
  }

  const usage = tenant.current_usage || {};
  const limits = tenant.usage_limits || {};
  const since30 = subDays(new Date(), 30).toISOString();
  const since60 = subDays(new Date(), 60).toISOString();
  const countSessions = () => supabase.from("tryon_sessions").select("*", { count: "exact", head: true }).eq("tenant_id", admin.tenant_id);

  const [{ data: products }, { data: sessions }, { data: analytics }, { count: last30 }, { count: prior30 }] = await Promise.all([
    supabase.from("products").select("*").eq("tenant_id", admin.tenant_id).order("created_at", { ascending: false }),
    supabase.from("tryon_sessions").select("*").eq("tenant_id", admin.tenant_id).order("created_at", { ascending: false }),
    supabase.from("tenant_analytics").select("*").eq("tenant_id", admin.tenant_id).order("date", { ascending: false }).limit(90),
    countSessions().gte("created_at", since30),
    countSessions().gte("created_at", since60).lt("created_at", since30),
  ]);

  const typedProducts = (products as Product[] | null) || [];
  const typedSessions = (sessions as TryOnSession[] | null) || [];
  const typedAnalytics = (analytics as TenantAnalytics[] | null) || [];
  const active = typedProducts.filter((p) => p.is_active).length;
  const shoppers = new Set(typedSessions.map((x) => x.user_session_id).filter(Boolean)).size;
  const used = usage.tryons_this_month || 0;
  const limit = limits.max_tryons_per_month || 0;
  const change = prior30 ? Math.round((((last30 || 0) - prior30) / prior30) * 100) : null;

  const kpis = [
    ["Try-ons (30 days)", (last30 || 0).toLocaleString(), change === null ? "No earlier data" : `${change >= 0 ? "+" : ""}${change}% vs prior 30 days`],
    ["Active garments", active, `${typedProducts.length - active} inactive`],
    ["Unique shoppers", shoppers.toLocaleString(), "From try-on sessions"],
    ["Try-on quota used", limit ? `${Math.round((used / limit) * 100)}%` : used, limit ? `${used.toLocaleString()} of ${limit.toLocaleString()} this month` : "No monthly limit"],
  ];

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <div className="space-y-6 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-[32px] font-semibold">Store overview</h1>
            <p className="text-sm text-muted-foreground">
              {tenant.pricing_plans?.name ? `Plan: ${tenant.pricing_plans.name}. ` : ""}Store slug: <span className="font-mono">{tenant.slug}</span>
            </p>
          </div>
          <Link href={`/${tenant.slug}/products/new`} className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        </div>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {kpis.map(([title, value, note]) => (
            <div key={title} className="rounded-lg border border-border bg-card p-4 sm:p-6">
              <p className="text-xs font-bold text-muted-foreground">{title}</p>
              <p className="font-heading text-[32px] sm:text-[44px] font-semibold tabular-nums">{value}</p>
              <p className="text-xs font-bold text-muted-foreground">{note}</p>
            </div>
          ))}
        </div>
        <CatalogTable products={typedProducts} tenantSlug={tenant.slug} />
        <RevenueSection analytics={typedAnalytics} />
        <SalesChart sessions={typedSessions} />
      </div>
    </Suspense>
  );
}
