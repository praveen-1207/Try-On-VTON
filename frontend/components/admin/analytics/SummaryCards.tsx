interface SummaryCardsProps {
  totalTryons: number;
  completedTryons: number;
  failedTryons: number;
  totalProducts: number;
  activeProducts: number;
}

export function SummaryCards({ totalTryons, completedTryons, failedTryons, totalProducts, activeProducts }: SummaryCardsProps) {
  const rate = totalTryons ? Math.round((completedTryons / totalTryons) * 100) : 0;
  const cards = [
    ["Total try-ons", totalTryons.toLocaleString(), "All time"],
    ["Success rate", `${rate}%`, `${completedTryons.toLocaleString()} completed`],
    ["Products", totalProducts, `${activeProducts} active`],
    ["Failed try-ons", failedTryons.toLocaleString(), "All time"],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map(([title, value, note]) => (
        <div key={title} className="rounded-lg border border-border bg-card p-4 sm:p-6">
          <p className="text-xs font-bold text-muted-foreground">{title}</p>
          <p className="font-heading text-[32px] font-semibold tabular-nums sm:text-[44px]">{value}</p>
          <p className="text-xs font-bold text-muted-foreground">{note}</p>
        </div>
      ))}
    </div>
  );
}
