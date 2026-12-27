"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import type { Product } from "@/types";

interface SimilarProductsProps {
  productId: string;
  tenantId: string;
}

export function SimilarProducts({ productId, tenantId }: SimilarProductsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/products/${productId}/similar`);
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();
        setProducts(data.products || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [productId, tenantId]);

  if (loading) {
    return (
      <section className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="aspect-[3/4] rounded-lg bg-muted" />
        ))}
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section className="border-t border-border pt-4 space-y-4">
      <h2 className="font-heading text-2xl font-semibold">You may also like</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        {products.slice(0, 6).map((p) => (
          <Link key={p.id} href={`/product/${p.id}`} className="rounded-lg overflow-hidden border border-border bg-card hover:border-primary">
            <div className="relative aspect-[3/4] bg-muted">
              <Image src={p.base_image_url} alt={p.name} fill className="object-cover" />
            </div>
            <div className="p-3 sm:p-4">
              <p className="font-bold line-clamp-2">{p.name}</p>
              {p.price !== null && p.price !== undefined && (
                <p className="text-sm font-bold text-primary tabular-nums">
                  <CurrencyDisplay amount={p.price} sourceCurrency={p.currency || "INR"} />
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
