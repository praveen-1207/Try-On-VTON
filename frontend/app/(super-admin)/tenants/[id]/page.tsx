import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { Tenant, Admin, Product } from "@/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { ArrowLeft, Building2, Users, Package } from "lucide-react";

interface TenantDetailPageProps {
  params: Promise<{ id: string }>;
}

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "active":
      return "default";
    case "trial":
      return "secondary";
    case "suspended":
      return "destructive";
    case "cancelled":
      return "outline";
    default:
      return "secondary";
  }
}

export default async function TenantDetailPage({ params }: TenantDetailPageProps) {
  const { id } = await params;

  const auth = await createClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) redirect("/auth/login?role=super-admin");

  const admin = createAdminClient();

  const { data: tenant } = await admin
    .from("tenants")
    .select("*")
    .eq("id", id)
    .single();

  if (!tenant) {
    notFound();
  }

  const typedTenant = tenant as Tenant;

  const planPromise = typedTenant.plan_id
    ? admin.from("pricing_plans").select("name, slug, currency").eq("id", typedTenant.plan_id).single()
    : Promise.resolve({ data: null });

  const [{ data: plan }, { data: admins }, { data: products }] = await Promise.all([
    planPromise,
    admin.from("admins").select("*").eq("tenant_id", id).order("created_at", { ascending: false }),
    admin.from("products").select("*").eq("tenant_id", id).order("created_at", { ascending: false }),
  ]);

  const typedAdmins = admins as Admin[] | null;
  const typedProducts = products as Product[] | null;

  const adminList = typedAdmins || [];
  const productList = typedProducts || [];

  const activeProducts = productList.filter((p) => p.is_active).length;
  const totalProducts = productList.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/tenants">
          <Button variant="outline" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {typedTenant.name}
        </h1>
        <Badge variant={statusVariant(typedTenant.status)}>{typedTenant.status}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Plan</CardTitle>
            <Building2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{plan?.name || "-"}</div>
            <div className="text-xs text-foreground/50">Slug: {typedTenant.slug}</div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Admins</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{typedAdmins?.length || 0}</div>
            <div className="text-xs text-foreground/50">Total team members</div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Products</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">
              {activeProducts}/{totalProducts}
            </div>
            <div className="text-xs text-foreground/50">Active / total dresses</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Admins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader className="bg-background">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-foreground/70">Name</TableHead>
                    <TableHead className="text-foreground/70">Email</TableHead>
                    <TableHead className="text-foreground/70">Role</TableHead>
                    <TableHead className="text-foreground/70">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(adminList || []).length === 0 ? (
                    <TableRow className="border-border">
                      <TableCell colSpan={4} className="text-center text-foreground/50">
                        No admins yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    adminList.map((a) => (
                      <TableRow key={a.id} className="border-border">
                        <TableCell className="font-medium">{a.full_name}</TableCell>
                        <TableCell className="text-foreground/70">{a.email}</TableCell>
                        <TableCell className="text-foreground/70">{a.role}</TableCell>
                        <TableCell className="text-foreground/70">
                          {a.is_active ? "Active" : "Inactive"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Recent Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader className="bg-background">
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-foreground/70">Name</TableHead>
                    <TableHead className="text-foreground/70">Category</TableHead>
                    <TableHead className="text-foreground/70">Price</TableHead>
                    <TableHead className="text-foreground/70">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(productList || []).length === 0 ? (
                    <TableRow className="border-border">
                      <TableCell colSpan={4} className="text-center text-foreground/50">
                        No products yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    productList.slice(0, 5).map((p) => (
                      <TableRow key={p.id} className="border-border">
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell className="text-foreground/70">{p.category}</TableCell>
                        <TableCell className="text-foreground/70">
                          {p.price !== null && p.price !== undefined ? (
                            <CurrencyDisplay amount={p.price} sourceCurrency={p.currency || plan?.currency || "USD"} />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell className="text-foreground/70">
                          {p.is_active ? "Active" : "Inactive"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <dl className="grid grid-cols-[140px_1fr] gap-y-2 text-sm">
          <dt className="font-medium text-foreground/70">Tenant ID</dt>
          <dd className="text-foreground">{typedTenant.id}</dd>
          <dt className="font-medium text-foreground/70">Billing Email</dt>
          <dd className="text-foreground">{typedTenant.billing_email || "-"}</dd>
          <dt className="font-medium text-foreground/70">Created</dt>
          <dd className="text-foreground">
            {typedTenant.created_at
              ? format(new Date(typedTenant.created_at), "MMM d, yyyy")
              : "-"}
          </dd>
          <dt className="font-medium text-foreground/70">Trial Ends</dt>
          <dd className="text-foreground">
            {typedTenant.trial_ends_at
              ? format(new Date(typedTenant.trial_ends_at), "MMM d, yyyy")
              : "-"}
          </dd>
          <dt className="font-medium text-foreground/70">Subscription Ends</dt>
          <dd className="text-foreground">
            {typedTenant.subscription_ends_at
              ? format(new Date(typedTenant.subscription_ends_at), "MMM d, yyyy")
              : "-"}
          </dd>
        </dl>
      </div>
    </div>
  );
}
