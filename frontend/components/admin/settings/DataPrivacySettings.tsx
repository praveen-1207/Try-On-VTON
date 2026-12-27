"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DataPrivacySettings({ adminRole }: { adminRole: string }) {
  return (
    <Card>
      <CardHeader><CardTitle>Data and privacy</CardTitle></CardHeader>
      <CardContent><p className="text-sm text-muted-foreground">Data retention and privacy controls.</p></CardContent>
    </Card>
  );
}
