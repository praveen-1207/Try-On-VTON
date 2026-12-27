import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { PaymentPageClient } from "@/components/public/PaymentPageClient";
import type { StoreInfo, PaymentInfo } from "@/types";

interface PaymentPageProps {
  searchParams: Promise<{
    t?: string;
    p?: string;
    name?: string;
  }>;
}

export default async function PaymentPage({ searchParams }: PaymentPageProps) {
  const { t: tenantSlug, p: productId, name: productName } = await searchParams;

  if (!tenantSlug) {
    notFound();
  }

  const admin = createAdminClient();
  const { data: tenant } = await admin
    .from("tenants")
    .select("id, name, slug, status, settings, store_info, payment_info")
    .eq("slug", tenantSlug)
    .single();

  if (!tenant || tenant.status === "suspended") {
    notFound();
  }

  let productPrice: number | null = null;
  let resolvedProductName = productName || "";
  let productCurrency = "INR";

  if (productId) {
    const { data: product } = await admin
      .from("products")
      .select("name, price, currency")
      .eq("id", productId)
      .eq("tenant_id", tenant.id)
      .single();
    if (product) {
      productPrice = product.price;
      resolvedProductName = product.name;
      if (product.currency) productCurrency = product.currency;
    }
  }

  const finalAmount = productPrice;

  return (
    <PaymentPageClient
      tenant={{
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        settings: tenant.settings as { brand_color?: string } | null,
        store_info: (tenant.store_info as StoreInfo | null) || {},
        payment_info: (tenant.payment_info as PaymentInfo | null) || {},
      }}
      productId={productId}
      productName={resolvedProductName}
      amount={finalAmount}
      currency={productCurrency}
    />
  );
}
