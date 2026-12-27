"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function NotificationSettings({ settings, adminRole }: { settings: Record<string, unknown>; adminRole: string }) {
  return (
    <Card>
      <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
      <CardContent><p className="text-sm text-muted-foreground">Notification preferences are ready for configuration.</p></CardContent>
    </Card>
  );
}
