import type { Product } from "@/types";

export function ProductPreviewCard({
  product,
  form,
  categoryName,
  subcategoryName,
}: {
  product?: Partial<Product>;
  form?: {
    name?: string;
    description?: string;
  };
  categoryName?: string;
  subcategoryName?: string;
}) {
  const name =
    (form?.name as string | undefined) ??
    product?.name ??
    "Product preview";
  const description =
    (form?.description as string | undefined) ??
    product?.description ??
    undefined;
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="font-medium">{name}</p>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      {(categoryName || subcategoryName) && (
        <p className="mt-2 text-xs text-muted-foreground">
          {[categoryName, subcategoryName].filter(Boolean).join(" / ")}
        </p>
      )}
    </div>
  );
}
