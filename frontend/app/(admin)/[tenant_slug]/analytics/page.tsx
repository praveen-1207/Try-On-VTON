import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import type { Product, TryOnSession } from "@/types";
import { SummaryCards } from "@/components/admin/analytics/SummaryCards";
import { TryOnStatusChart } from "@/components/admin/analytics/TryOnStatusChart";
import { TryOnTrendChart } from "@/components/admin/analytics/TryOnTrendChart";
import { TopProductsTable } from "@/components/admin/analytics/TopProductsTable";
import { RecentSessionsTable } from "@/components/admin/analytics/RecentSessionsTable";

interface AdminAnalyticsPageProps {
  params: Promise<{ tenant_slug: string }>;
}

export default async function AdminAnalyticsPage({ params }: AdminAnalyticsPageProps) {
  const { tenant_slug } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?role=admin");

  const { data: admin } = await supabase
    .from("admins")
    .select("tenant_id, tenants!inner(id, name, slug)")
    .eq("id", user.id)
    .single();

  if (!admin) redirect("/auth/login?role=admin");

  const tenant = admin.tenants as unknown as { id: string; name: string; slug: string };
  if (tenant.slug !== tenant_slug) {
    notFound();
  }

  const [{ data: products }, { data: sessions }] = await Promise.all([
    supabase.from("products").select("*").eq("tenant_id", admin.tenant_id).order("created_at", { ascending: false }),
    supabase.from("tryon_sessions").select("*").eq("tenant_id", admin.tenant_id).order("created_at", { ascending: false }),
  ]);

  const typedProducts = products as Product[] | null;
  const typedSessions = sessions as TryOnSession[] | null;

  const totalTryons = typedSessions?.length || 0;
  const completedTryons = typedSessions?.filter((s) => s.status === "completed").length || 0;
  const failedTryons = typedSessions?.filter((s) => s.status === "failed").length || 0;
  const pendingTryons = typedSessions?.filter((s) => s.status === "pending").length || 0;
  const processingTryons = typedSessions?.filter((s) => s.status === "processing").length || 0;
  const totalProducts = typedProducts?.length || 0;
  const activeProducts = typedProducts?.filter((p) => p.is_active).length || 0;

  const productMap = new Map(typedProducts?.map((p) => [p.id, p.name]) || []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-[32px] font-semibold">Analytics</h1>
        <p className="text-muted-foreground">Insights for {tenant.name}</p>
      </div>

      <SummaryCards
        totalTryons={totalTryons}
        completedTryons={completedTryons}
        failedTryons={failedTryons}
        totalProducts={totalProducts}
        activeProducts={activeProducts}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <TryOnTrendChart sessions={typedSessions || []} />
        <TryOnStatusChart
          completed={completedTryons}
          failed={failedTryons}
          pending={pendingTryons}
          processing={processingTryons}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <TopProductsTable products={typedProducts || []} sessions={typedSessions || []} />
        <RecentSessionsTable sessions={typedSessions || []} productMap={productMap} />
      </div>
    </div>
  );
}
