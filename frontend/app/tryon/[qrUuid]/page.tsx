import { notFound } from "next/navigation";
import { TryOnExperience } from "@/components/tryon/TryOnExperience";

interface TryOnResponse {
  product: {
    id: string;
    name: string;
    description: string | null;
    price: number | null;
    currency: string;
    category: string;
    base_image_url: string;
    qr_code_uuid: string;
  };
  tenant: {
    name: string;
    slug: string;
    status: string;
    settings: { brand_color?: string } | null;
  };
}

export default async function GuestTryOnPage({
  params,
}: {
  params: Promise<{ qrUuid: string }>;
}) {
  const { qrUuid } = await params;
  const apiUrl =
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:4000";
  const response = await fetch(
    `${apiUrl}/api/v1/try-on/${encodeURIComponent(qrUuid)}`,
    { cache: "no-store" },
  );

  if (response.status === 404) notFound();
  if (!response.ok) {
    throw new Error("Could not load this product. Make sure the backend is running.");
  }

  const data = (await response.json()) as TryOnResponse;
  return (
    <TryOnExperience
      product={data.product}
      tenant={data.tenant}
      qrUuid={data.product.qr_code_uuid}
    />
  );
}
