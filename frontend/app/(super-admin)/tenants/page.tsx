import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { Tenant } from "@/types";
import { TenantsTable } from "@/components/super-admin/TenantsTable";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function SuperAdminTenantsPage() {
  const admin = createAdminClient();
  const { data: tenants } = await admin
    .from("tenants")
    .select("*, pricing_plans(name, slug)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[32px] font-semibold">Tenants</h1>
        <Link
          href="/tenants/new"
          className={cn(buttonVariants(), "inline-flex items-center justify-center")}
        >
          Create Tenant
        </Link>
      </div>

      <TenantsTable tenants={(tenants as (Tenant & { pricing_plans?: { name: string; slug: string } | null })[]) || []} />
    </div>
  );
}
