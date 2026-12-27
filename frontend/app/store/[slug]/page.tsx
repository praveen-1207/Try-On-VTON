import { notFound } from "next/navigation";
import { StorefrontPageClient } from "@/components/public/StorefrontPageClient";

interface StoreResponse {
  store: {
    id: string;
    name: string;
    slug: string;
    status: string;
    settings: { brand_color?: string } | null;
    store_info: {
      logo_url?: string | null;
      name?: string;
      address?: string | null;
      contact_number?: string | null;
      whatsapp_number?: string | null;
      working_hours?: string | null;
    };
  };
  products: Array<{
    id: string;
    name: string;
    description: string | null;
    category: string;
    price: number | null;
    currency: string;
    base_image_url: string;
    qr_code_uuid: string;
    ai_product_image_url?: string | null;
  }>;
}

export default async function StorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const apiUrl =
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:4000";
  const response = await fetch(
    `${apiUrl}/api/v1/stores/${encodeURIComponent(slug)}`,
    { cache: "no-store" },
  );

  if (response.status === 404) notFound();
  if (!response.ok) {
    throw new Error("Could not load this store. Make sure the backend is running.");
  }

  const data = (await response.json()) as StoreResponse;
  return (
    <StorefrontPageClient
      tenant={{
        id: data.store.id,
        name: data.store.name,
        slug: data.store.slug,
        settings: data.store.settings,
        store_info: data.store.store_info ?? {},
        payment_info: {},
      }}
      products={data.products}
    />
  );
}
