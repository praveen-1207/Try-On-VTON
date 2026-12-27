import type { TryOnSession } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function RecentSessionsTable({
  sessions,
  productMap,
}: {
  sessions: TryOnSession[];
  productMap?: Map<string, string>;
}) {
  return (
    <Card>
      <CardHeader><CardTitle>Recent try-ons</CardTitle></CardHeader>
      <CardContent>{sessions.length} recent sessions</CardContent>
    </Card>
  );
}
