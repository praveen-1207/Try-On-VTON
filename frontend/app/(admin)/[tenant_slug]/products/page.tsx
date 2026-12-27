import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Product } from "@/types";
import { ProductsTable } from "@/components/admin/ProductsTable";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function AdminProductsPage({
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

  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("tenant_id", admin.tenant_id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[32px] font-semibold">Products</h1>
        <Link
          href={`/${tenant_slug}/products/new`}
          className={cn(buttonVariants(), "h-11 px-5 font-bold")}
        >
          Add product
        </Link>
      </div>

      <ProductsTable products={(products as Product[]) || []} tenantSlug={tenant_slug} />
    </div>
  );
}
