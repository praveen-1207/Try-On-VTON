import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileForm } from "@/components/super-admin/settings/ProfileForm";
import { BrandingForm } from "@/components/super-admin/settings/BrandingForm";
import { BillingDefaultsForm } from "@/components/super-admin/settings/BillingDefaultsForm";
import { NotificationSettingsForm } from "@/components/super-admin/settings/NotificationSettingsForm";
import { PricingPlansManager } from "@/components/super-admin/settings/PricingPlansManager";
import { SecuritySettings } from "@/components/super-admin/settings/SecuritySettings";
import { WebhookSettings } from "@/components/super-admin/settings/WebhookSettings";
import { SuperAdminManager } from "@/components/super-admin/settings/SuperAdminManager";
import { PlatformExportImport } from "@/components/super-admin/settings/PlatformExportImport";
import { MaintenanceFeatureToggles } from "@/components/super-admin/settings/MaintenanceFeatureToggles";
import { PlatformFeaturePlaceholder } from "@/components/super-admin/settings/PlatformFeaturePlaceholder";
import type { PricingPlan, SuperAdmin } from "@/types";

interface SettingsData {
  profile: SuperAdmin | null;
  branding: Record<string, unknown>;
  billingDefaults: Record<string, unknown>;
  notifications: Record<string, unknown>;
  security: Record<string, unknown>;
  webhooks: Record<string, unknown>;
  featureToggles: Record<string, unknown>;
  maintenance: Record<string, unknown>;
  plans: PricingPlan[];
}

async function getSettings(): Promise<SettingsData> {
  const auth = await createClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) redirect("/auth/login?role=super-admin");

  const admin = createAdminClient();
  const { data: superAdmin } = await admin
    .from("super_admins")
    .select("id, email, full_name, role, created_at")
    .eq("id", user.id)
    .single();
  if (!superAdmin) redirect("/auth/login?role=super-admin");

  const { data: settings } = await admin.from("platform_settings").select("key, value");
  const settingsMap: Record<string, Record<string, unknown>> = {};
  for (const row of settings || []) {
    settingsMap[row.key] = row.value as Record<string, unknown>;
  }

  const { data: plans } = await admin
    .from("pricing_plans")
    .select("*")
    .order("price_monthly")
    .returns<PricingPlan[]>();

  return {
    profile: superAdmin as SuperAdmin,
    branding: settingsMap.branding || {},
    billingDefaults: settingsMap.billing_defaults || {},
    notifications: settingsMap.notifications || {},
    security: settingsMap.security || {},
    webhooks: settingsMap.webhooks || {},
    featureToggles: settingsMap.feature_toggles || {},
    maintenance: settingsMap.maintenance || {},
    plans: plans || [],
  };
}

export default async function SuperAdminSettingsPage() {
  const { profile, branding, billingDefaults, notifications, security, webhooks, featureToggles, maintenance, plans } =
    await getSettings();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-[32px] font-semibold">Settings</h1>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-4 flex-wrap h-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="platform">Platform</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="plans">Pricing Plans</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="admins">Admins</TabsTrigger>
          <TabsTrigger value="toggles">Toggles</TabsTrigger>
          <TabsTrigger value="export">Export/Import</TabsTrigger>
          <TabsTrigger value="more">More</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <ProfileForm profile={profile} />
        </TabsContent>

        <TabsContent value="platform" className="space-y-4">
          <BrandingForm branding={branding} />
        </TabsContent>

        <TabsContent value="billing" className="space-y-4">
          <BillingDefaultsForm defaults={billingDefaults} />
        </TabsContent>

        <TabsContent value="plans" className="space-y-4">
          <PricingPlansManager plans={plans} />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <SecuritySettings settings={{ security }} />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <NotificationSettingsForm settings={notifications} />
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          <WebhookSettings settings={{ webhooks }} />
        </TabsContent>

        <TabsContent value="admins" className="space-y-4">
          <SuperAdminManager />
        </TabsContent>

        <TabsContent value="toggles" className="space-y-4">
          <MaintenanceFeatureToggles
            featureToggles={featureToggles}
            maintenance={maintenance}
          />
        </TabsContent>

        <TabsContent value="export" className="space-y-4">
          <PlatformExportImport />
        </TabsContent>

        <TabsContent value="more" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <PlatformFeaturePlaceholder
              title="Support Tickets"
              description="Track and respond to tenant support requests."
            />
            <PlatformFeaturePlaceholder
              title="Announcements"
              description="Broadcast platform-wide announcements to tenants."
            />
            <PlatformFeaturePlaceholder
              title="Backups"
              description="Schedule and manage platform backups."
            />
            <PlatformFeaturePlaceholder
              title="Security Logs"
              description="View detailed authentication and security events."
            />
            <PlatformFeaturePlaceholder
              title="Blocked Users"
              description="Manage banned accounts and IP blocks."
            />
            <PlatformFeaturePlaceholder
              title="Session Monitoring"
              description="Monitor active sessions across the platform."
            />
            <PlatformFeaturePlaceholder
              title="Usage Analytics"
              description="Detailed usage breakdowns per tenant and feature."
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
