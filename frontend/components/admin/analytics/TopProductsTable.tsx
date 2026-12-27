import Image from "next/image";
import { Product, TryOnSession } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TopProductsTableProps {
  products: Product[];
  sessions: TryOnSession[];
}

export function TopProductsTable({ products, sessions }: TopProductsTableProps) {
  const tryonCountByProduct = new Map<string, number>();
  for (const session of sessions) {
    tryonCountByProduct.set(
      session.product_id,
      (tryonCountByProduct.get(session.product_id) || 0) + 1
    );
  }

  const topProducts = products
    .map((product) => ({
      ...product,
      tryonCount: tryonCountByProduct.get(product.id) || 0,
    }))
    .sort((a, b) => b.tryonCount - a.tryonCount)
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top tried garments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {topProducts.length === 0 && <p className="text-muted-foreground">No products yet.</p>}
        {topProducts.map((product) => (
          <div key={product.id} className="flex items-center gap-3 rounded-md bg-muted p-2">
            <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-sm">
              <Image src={product.base_image_url} alt="" fill className="object-cover" />
            </span>
            <span className="min-w-0 flex-1 truncate font-bold">{product.name}</span>
            <span className="font-mono font-bold text-primary">{product.tryonCount}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
