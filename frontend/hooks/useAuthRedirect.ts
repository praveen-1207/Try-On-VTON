"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function useAuthRedirect(destination?: string) {
  const router = useRouter();

  async function redirectToDashboard() {
    if (destination) {
      router.replace(destination);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/auth/login");
      return;
    }

    const { data: superAdmin } = await supabase
      .from("super_admins")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (superAdmin) {
      router.replace("/dashboard");
      return;
    }

    const { data: admin } = await supabase
      .from("admins")
      .select("tenant_id")
      .eq("id", user.id)
      .maybeSingle();

    if (admin) {
      const { data: tenant } = await supabase
        .from("tenants")
        .select("slug")
        .eq("id", admin.tenant_id)
        .maybeSingle();
      router.replace(tenant?.slug ? `/${tenant.slug}/dashboard` : "/auth/login");
      return;
    }

    router.replace("/auth/login");
  }

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace(destination ?? "/auth/login");
      }
    });
  }, [destination, router]);

  return { redirectToDashboard };
}
