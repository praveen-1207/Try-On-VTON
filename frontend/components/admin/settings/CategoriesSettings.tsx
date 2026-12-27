"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CategoriesSettings(props: { tenantId: string; adminRole: string }) {
  return (
    <Card>
      <CardHeader><CardTitle>Categories</CardTitle></CardHeader>
      <CardContent><p className="text-sm text-muted-foreground">Category management will appear here.</p></CardContent>
    </Card>
  );
}
