"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SuperAdmin } from "@/types";

export function ProfileForm({ profile }: { profile: SuperAdmin | null }) {
  return <Card><CardHeader><CardTitle>Profile</CardTitle></CardHeader><CardContent>{profile?.full_name ?? "Super admin"}</CardContent></Card>;
}
