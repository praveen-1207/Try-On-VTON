import type { Product } from "@/types";
import { EmptyState } from "./EmptyState";
import { Tag } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
}

interface TopDressCategoriesProps {
  products: Product[];
  categories: CategoryItem[];
}

const barColors = ["#77561E", "#B08A5B", "#8F6A42", "#BFB09A", "#ECE8E0"];

export function TopDressCategories({
  products,
  categories,
}: TopDressCategoriesProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const counts = new Map<string, number>();
  for (const product of products) {
    const name =
      categoryMap.get(product.category) || product.category || "Uncategorized";
    counts.set(name, (counts.get(name) || 0) + 1);
  }

  const total = products.length;

  const topCategories = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (topCategories.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 transition-all">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">Top Dress Categories</h3>
          <p className="text-sm text-foreground/50">Most popular categories</p>
        </div>
        <EmptyState
          icon={Tag}
          title="No categories"
          description="Category breakdown will appear once products are added."
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-foreground">Top Dress Categories</h3>
        <p className="text-sm text-foreground/50">Most popular categories</p>
      </div>

      <div className="space-y-4">
        {topCategories.map(([name, count], index) => {
          const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
          const color = barColors[index % barColors.length];
          return (
            <div key={name} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{name}</span>
                <span className="text-xs text-foreground/70">
                  {count} ({percentage}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-accent/50">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
