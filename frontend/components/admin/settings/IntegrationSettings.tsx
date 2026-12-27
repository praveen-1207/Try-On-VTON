"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function IntegrationSettings(props: { tenantId: string; settings: Record<string, unknown>; adminRole: string }) {
  return (
    <Card>
      <CardHeader><CardTitle>Integrations</CardTitle></CardHeader>
      <CardContent><p className="text-sm text-muted-foreground">No integrations configured.</p></CardContent>
    </Card>
  );
}
