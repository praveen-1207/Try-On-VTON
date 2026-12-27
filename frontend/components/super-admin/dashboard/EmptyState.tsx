import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent/60 text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="text-sm font-medium text-foreground">{title}</h4>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-foreground/50">
        {description}
      </p>
    </div>
  );
}
