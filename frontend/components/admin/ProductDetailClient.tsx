"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Product } from "@/types";
import { ProductForm } from "./ProductForm";
import { ArrowLeft, Trash2 } from "lucide-react";

interface ProductDetailClientProps {
  product: Product;
  tenantSlug: string;
  publicTryOnUrl: string;
  qrSvg: string;
}

export function ProductDetailClient({
  product,
  tenantSlug,
  publicTryOnUrl,
  qrSvg,
}: ProductDetailClientProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const productPageUrl = `${process.env.NEXT_PUBLIC_APP_URL}/product/${product.id}`;

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Failed to delete product");
      }
      toast.success("Product deleted");
      router.push(`/${tenantSlug}/products`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete product");
    } finally {
      setDeleting(false);
    }
  };

  const pill = "inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-bold";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href={`/${tenantSlug}/products`} className="inline-flex items-center gap-1 text-xs font-bold text-primary">
            <ArrowLeft className="h-3 w-3" /> Back to catalog
          </Link>
          <h1 className="font-heading text-[32px] font-semibold">{product.name}</h1>
          <p className="text-sm text-muted-foreground">
            {product.category}{product.subcategory ? `, ${product.subcategory}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/product/${product.id}`} target="_blank" className={pill}>Preview page</Link>
          <Button variant="destructive" className="h-11 px-5" onClick={handleDelete} disabled={deleting}>
            <Trash2 className="mr-1 h-4 w-4" />
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_300px]">
        <ProductForm tenantSlug={tenantSlug} product={product} mode="edit" />

        <aside className="order-first space-y-4 rounded-xl border border-border bg-card p-6 xl:order-last">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-2xl font-semibold">In-store QR tag</h2>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
              {product.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">Scanning opens this product’s page, where shoppers can try it on.</p>
          <div className="space-y-2 rounded-lg border border-border bg-muted p-4">
            <div className="flex justify-center rounded-md bg-white p-3" dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <p className="break-all text-center font-mono text-xs">{publicTryOnUrl}</p>
          </div>
          <a href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`} download={`qr-${product.id}.svg`} className={`${pill} w-full`}>
            Download QR
          </a>
          <Button
            variant="secondary"
            className="h-11 w-full"
            onClick={() => {
              navigator.clipboard.writeText(productPageUrl);
              toast.success("Product page link copied");
            }}
          >
            Copy product page link
          </Button>
        </aside>
      </div>
    </div>
  );
}
