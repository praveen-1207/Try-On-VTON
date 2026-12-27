"use client";

import { ProductForm } from "./ProductForm";

export function CreateProductForm({ tenantSlug }: { tenantSlug: string }) {
  return <ProductForm tenantSlug={tenantSlug} />;
}
