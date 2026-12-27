import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { SuperAdminNav } from "@/components/super-admin/SuperAdminNav";

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?role=super-admin");
  }

  const admin = createAdminClient();
  const { data: superAdmin } = await admin
    .from("super_admins")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!superAdmin) {
    redirect("/auth/login?role=super-admin");
  }

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      <SuperAdminNav />
      <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-8">{children}</main>
    </div>
  );
}
