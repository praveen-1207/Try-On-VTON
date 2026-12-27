export function Progress({
  value,
  className,
}: {
  value?: number;
  className?: string;
}) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-muted ${className ?? ""}`}>
      <div
        className="h-full bg-primary"
        style={{ width: `${Math.max(0, Math.min(100, value ?? 0))}%` }}
      />
    </div>
  );
}
