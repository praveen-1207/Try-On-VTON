import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?role=admin");
  }

  const { data: admin } = await supabase
    .from("admins")
    .select("tenant_id, role, tenants!inner(id, slug, name, status)")
    .eq("id", user.id)
    .single();

  if (!admin) {
    redirect("/auth/login?role=admin");
  }

  const tenant = admin.tenants as unknown as { id: string; slug: string; name: string; status: string };
  if (tenant.status === "suspended") {
    redirect("/auth/login?role=admin");
  }

  return (
    <div className="h-screen flex overflow-hidden">
      <AdminNav tenantName={tenant.name} tenantSlug={tenant.slug} />
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
