"use client";

interface JsonValueProps {
  value: unknown;
}

export function JsonValue({ value }: JsonValueProps) {
  return (
    <pre className="max-h-64 overflow-auto rounded-lg bg-foreground p-3 text-xs text-card">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}
