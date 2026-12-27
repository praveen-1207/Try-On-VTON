import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { CreateProductForm } from "@/components/admin/CreateProductForm";

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ tenant_slug: string }>;
}) {
  const { tenant_slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?role=admin");

  const { data: admin } = await supabase
    .from("admins")
    .select("tenant_id, tenants!inner(slug)")
    .eq("id", user.id)
    .single();
  if (!admin) redirect("/auth/login?role=admin");

  const tenant = admin.tenants as unknown as { slug: string };
  if (tenant.slug !== tenant_slug) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-[32px] font-semibold">Add Product</h1>
      <div>
        <CreateProductForm tenantSlug={tenant_slug} />
      </div>
    </div>
  );
}
