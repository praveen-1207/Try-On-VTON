import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function UsageLimitsCard({ usage, limits }: { usage: Record<string, number>; limits: Record<string, number> }) {
  return (
    <Card>
      <CardHeader><CardTitle>Usage and limits</CardTitle></CardHeader>
      <CardContent>
        {Object.entries(limits).map(([key, limit]) => (
          <div key={key} className="flex justify-between border-b py-2 text-sm">
            <span>{key}</span><span>{usage[key] ?? 0} / {limit}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
