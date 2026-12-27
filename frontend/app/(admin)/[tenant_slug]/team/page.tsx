import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect, notFound } from "next/navigation";
import type { Admin } from "@/types";
import { TeamManager } from "@/components/admin/settings/TeamManager";

interface TeamPageProps {
  params: Promise<{ tenant_slug: string }>;
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { tenant_slug } = await params;

  const auth = await createClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) redirect("/auth/login?role=admin");

  const admin = createAdminClient();
  const { data: adminRow } = await admin
    .from("admins")
    .select("tenant_id, role, tenants!inner(id, name, slug)")
    .eq("id", user.id)
    .single();

  if (!adminRow) redirect("/auth/login?role=admin");

  const tenant = adminRow.tenants as unknown as { id: string; slug: string; name: string };
  if (tenant.slug !== tenant_slug) {
    notFound();
  }

  const { data: team } = await admin
    .from("admins")
    .select("id, email, full_name, role, is_primary_owner, is_active, created_at")
    .eq("tenant_id", adminRow.tenant_id)
    .order("created_at", { ascending: false })
    .returns<Admin[]>();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-[32px] font-semibold">Team</h1>
        <p className="text-muted-foreground">Manage who can access {tenant.name}.</p>
      </div>
      <TeamManager team={team || []} adminRole={adminRow.role} />
    </div>
  );
}
