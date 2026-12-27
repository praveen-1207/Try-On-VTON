import { LoginForm } from "@/components/shared/LoginForm";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: superAdmin } = await supabase
      .from("super_admins")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (superAdmin) {
      redirect("/dashboard");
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

      if (tenant?.slug) {
        redirect(`/${tenant.slug}/dashboard`);
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-[32px] font-semibold">TryIt</h1>
          <p className="text-muted-foreground">Sign in to your workspace</p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground">
          Don’t have a store yet?{" "}
          <Link href="/auth/signup" className="font-bold text-primary underline underline-offset-4">Create one</Link>
        </p>
      </div>
    </div>
  );
}
