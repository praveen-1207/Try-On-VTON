import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import type { Tenant, PricingPlan } from "@/types";
import type { BillingEvent } from "@/types";

interface TenantWithPlan extends Tenant {
  pricing_plans: PricingPlan | null;
}

interface BillingPlanCardProps {
  tenant: TenantWithPlan;
  billingEvents: BillingEvent[];
}

export function BillingPlanCard({ tenant, billingEvents }: BillingPlanCardProps) {
  const plan = tenant.pricing_plans;
  const usage = (tenant.current_usage as Record<string, number>) || {};
  const limits = (tenant.usage_limits as Record<string, number>) || {};

  const usageRows = [
    { label: "Try-ons this month", used: usage.tryons_this_month || 0, limit: limits.max_tryons_per_month || 0 },
    { label: "Products", used: usage.products || 0, limit: limits.max_products || 0 },
    { label: "Storage (GB)", used: usage.storage_gb || 0, limit: limits.max_storage_gb || 0 },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>Your subscription and usage limits.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Plan</p>
              <p className="text-lg font-medium">{plan?.name || "-"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p>
                <Badge variant={tenant.status === "active" ? "default" : "secondary"}>
                  {tenant.status}
                </Badge>
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Monthly Price</p>
              <p className="text-lg font-medium">
                {plan ? (
                  <CurrencyDisplay
                    amount={plan.price_monthly}
                    sourceCurrency={plan.currency || "USD"}
                  />
                ) : (
                  "-"
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Overage per Try-on</p>
              <p className="text-lg font-medium">
                {plan ? (
                  <CurrencyDisplay
                    amount={Number(
                      (plan.features as Record<string, unknown>)?.overage_per_tryon || 0
                    )}
                    sourceCurrency={plan.currency || "USD"}
                  />
                ) : (
                  "-"
                )}
              </p>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Resource</TableHead>
                  <TableHead className="text-right">Used</TableHead>
                  <TableHead className="text-right">Limit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usageRows.map((row) => (
                  <TableRow key={row.label}>
                    <TableCell>{row.label}</TableCell>
                    <TableCell className="text-right">{row.used}</TableCell>
                    <TableCell className="text-right">
                      {row.limit <= 0 ? "Unlimited" : row.limit}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Billing Events</CardTitle>
          <CardDescription>Invoices and payments for your store.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {billingEvents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      No billing events yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  billingEvents.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell>{event.event_type}</TableCell>
                      <TableCell>
                        {new Date(event.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <CurrencyDisplay
                          amount={event.amount}
                          sourceCurrency={event.currency}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
