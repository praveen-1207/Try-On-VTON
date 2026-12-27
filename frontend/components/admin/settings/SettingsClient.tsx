"use client";

import { useState } from "react";
import {
  Store,
  CreditCard,
  Receipt,
  Tags,
  Users,
  BarChart3,
  Bell,
  Plug,
  FileText,
  Shield,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StoreProfileForm } from "./StoreProfileForm";
import { BillingPlanCard } from "./BillingPlanCard";
import { TeamManager } from "./TeamManager";
import { UsageLimitsCard } from "./UsageLimitsCard";
import { NotificationSettings } from "./NotificationSettings";
import { IntegrationSettings } from "./IntegrationSettings";
import { CategoriesSettings } from "./CategoriesSettings";
import { DataPrivacySettings } from "./DataPrivacySettings";
import { DocumentsReports } from "./DocumentsReports";
import { PaymentInfoForm } from "./PaymentInfoForm";
import type { Tenant, PricingPlan, Admin } from "@/types";
import type { BillingEvent } from "@/types";

interface TenantWithPlan extends Tenant {
  pricing_plans: PricingPlan | null;
}

interface SettingsClientProps {
  tenant: TenantWithPlan;
  team: Admin[];
  billingEvents: BillingEvent[];
  adminRole: string;
  logoUrl: string;
  brandColor: string;
  usage: Record<string, number>;
  limits: Record<string, number>;
  settings: Record<string, unknown>;
}

const settingsGroups = [
  {
    title: "Store",
    items: [
      {
        value: "store",
        icon: Store,
        label: "Store Profile",
        description: "Name, branding, contact details and address",
      },
      {
        value: "payment",
        icon: CreditCard,
        label: "Payment",
        description: "Payment methods and account details",
      },
      {
        value: "billing",
        icon: Receipt,
        label: "Billing & Plan",
        description: "Current plan and billing history",
      },
      {
        value: "categories",
        icon: Tags,
        label: "Categories",
        description: "Product categories and subcategories",
      },
    ],
  },
  {
    title: "Team & Access",
    items: [
      {
        value: "team",
        icon: Users,
        label: "Team",
        description: "Members, roles and access",
      },
      {
        value: "usage",
        icon: BarChart3,
        label: "Usage & Limits",
        description: "Usage metrics and plan limits",
      },
    ],
  },
  {
    title: "Preferences",
    items: [
      {
        value: "notifications",
        icon: Bell,
        label: "Notifications",
        description: "Email and app notifications",
      },
      {
        value: "integrations",
        icon: Plug,
        label: "Integrations",
        description: "Connected third-party services",
      },
      {
        value: "documents",
        icon: FileText,
        label: "Documents & Reports",
        description: "Reports and document management",
      },
      {
        value: "privacy",
        icon: Shield,
        label: "Data & Privacy",
        description: "Privacy and data settings",
      },
    ],
  },
];

function SettingsList({
  onSelect,
}: {
  onSelect: (value: string) => void;
}) {
  return (
    <div className="space-y-6">
      {settingsGroups.map((group) => (
        <div key={group.title} className="space-y-2">
          <h3 className="font-heading text-xl font-semibold px-1">
            {group.title}
          </h3>
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {group.items.map((item, index) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onSelect(item.value)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent",
                    index !== group.items.length - 1 && "border-b"
                  )}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {item.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}

function SettingsDetail({
  value,
  onBack,
  props,
}: {
  value: string;
  onBack: () => void;
  props: SettingsClientProps;
}) {
  const {
    tenant,
    team,
    billingEvents,
    adminRole,
    logoUrl,
    brandColor,
    usage,
    limits,
    settings,
  } = props;

  function renderContent() {
    switch (value) {
      case "store":
        return (
          <StoreProfileForm
            tenant={tenant}
            logoUrl={logoUrl}
            brandColor={brandColor}
            adminRole={adminRole}
          />
        );
      case "payment":
        return <PaymentInfoForm tenant={tenant} adminRole={adminRole} />;
      case "billing":
        return <BillingPlanCard tenant={tenant} billingEvents={billingEvents} />;
      case "team":
        return <TeamManager team={team} adminRole={adminRole} />;
      case "usage":
        return <UsageLimitsCard usage={usage} limits={limits} />;
      case "notifications":
        return <NotificationSettings settings={settings} adminRole={adminRole} />;
      case "integrations":
        return (
          <IntegrationSettings
            tenantId={tenant.id}
            settings={settings}
            adminRole={adminRole}
          />
        );
      case "categories":
        return <CategoriesSettings tenantId={tenant.id} adminRole={adminRole} />;
      case "documents":
        return <DocumentsReports adminRole={adminRole} tenantSlug={tenant.slug} />;
      case "privacy":
        return <DataPrivacySettings adminRole={adminRole} />;
      default:
        return null;
    }
  }

  const itemLabel = settingsGroups
    .flatMap((g) => g.items)
    .find((i) => i.value === value)?.label;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1">
          <ArrowLeft className="h-4 w-4" />
          Settings
        </Button>
      </div>
      <div className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold">{itemLabel}</h2>
        {renderContent()}
      </div>
    </div>
  );
}

export function SettingsClient(props: SettingsClientProps) {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  if (activeSection) {
    return (
      <SettingsDetail
        value={activeSection}
        onBack={() => setActiveSection(null)}
        props={props}
      />
    );
  }

  return <SettingsList onSelect={setActiveSection} />;
}
