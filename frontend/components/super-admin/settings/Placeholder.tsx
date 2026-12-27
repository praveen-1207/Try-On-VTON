export function SettingsPlaceholder({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-lg border border-border p-4">
      <h3 className="font-medium">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}
