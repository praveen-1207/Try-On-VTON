"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DocumentsReports({ adminRole, tenantSlug }: { adminRole: string; tenantSlug: string }) {
  return (
    <Card>
      <CardHeader><CardTitle>Documents and reports</CardTitle></CardHeader>
      <CardContent><p className="text-sm text-muted-foreground">Reports can be generated for this tenant.</p></CardContent>
    </Card>
  );
}
