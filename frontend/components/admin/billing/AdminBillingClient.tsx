"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { CurrencySelector } from "@/components/shared/CurrencySelector";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { useCurrency } from "@/hooks/useCurrency";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreditCard, Receipt, Calendar, Mail, DollarSign } from "lucide-react";
import type { Tenant, PricingPlan } from "@/types";
import type { BillingEvent } from "@/types";

interface TenantWithPlan extends Tenant {
  pricing_plans: PricingPlan | null;
}

interface AdminBillingClientProps {
  tenant: TenantWithPlan;
  billingEvents: BillingEvent[];
}

function statusVariant(
  status: string
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "active":
      return "default";
    case "trial":
      return "secondary";
    case "suspended":
      return "destructive";
    case "cancelled":
      return "outline";
    default:
      return "secondary";
  }
}

function eventLabel(eventType: string) {
  return eventType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AdminBillingClient({
  tenant,
  billingEvents,
}: AdminBillingClientProps) {
  const plan = tenant.pricing_plans;
  const { convert } = useCurrency();

  const nextBillingDate = tenant.subscription_ends_at
    ? format(new Date(tenant.subscription_ends_at), "MMM d, yyyy")
    : tenant.trial_ends_at
      ? `Trial ends ${format(new Date(tenant.trial_ends_at), "MMM d, yyyy")}`
      : "-";

  const summary = useMemo(() => {
    let billed = 0;
    let paid = 0;
    for (const event of billingEvents) {
      const amount = convert(event.amount, event.currency);
      if (event.event_type === "invoice_generated") billed += amount;
      if (event.event_type === "payment_succeeded") paid += amount;
    }
    return { billed, paid, balance: billed - paid };
  }, [billingEvents, convert]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-heading text-[32px] font-semibold">Billing</h1>
          <p className="text-muted-foreground">
            Manage your plan, payments, and invoices.
          </p>
        </div>
        <CurrencySelector label="Display currency" className="sm:w-[180px]" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="transition-all duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plan?.name || "-"}</div>
            <p className="text-xs text-muted-foreground">
              <CurrencyDisplay
                amount={plan?.price_monthly}
                sourceCurrency={plan?.currency || "USD"}
              />
              /month
            </p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <Badge variant={statusVariant(tenant.status)}>{tenant.status}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Account status</p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Billing</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{nextBillingDate}</div>
            <p className="text-xs text-muted-foreground">Subscription renewal</p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Billing Email</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold truncate">
              {tenant.billing_email || "-"}
            </div>
            <p className="text-xs text-muted-foreground">Invoice recipient</p>
          </CardContent>
        </Card>
      </div>

      <Card className="transition-all duration-300 hover:shadow-md">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Billing Summary
            </CardTitle>
            <CardDescription>
              Totals converted to your selected currency.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <p className="text-xs text-muted-foreground">Total Billed</p>
              <p className="mt-1 text-2xl font-bold">
                <CurrencyDisplay amount={summary.billed} />
              </p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <p className="text-xs text-muted-foreground">Total Paid</p>
              <p className="mt-1 text-2xl font-bold">
                <CurrencyDisplay amount={summary.paid} />
              </p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/50 p-4">
              <p className="text-xs text-muted-foreground">Balance</p>
              <p className="mt-1 text-2xl font-bold">
                <CurrencyDisplay amount={summary.balance} />
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="transition-all duration-300 hover:shadow-md">
        <CardHeader>
          <CardTitle>Billing History</CardTitle>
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
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {billingEvents.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      No billing events yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  billingEvents.map((event) => (
                    <TableRow key={event.id} className="transition-colors">
                      <TableCell className="font-medium">
                        {eventLabel(event.event_type)}
                      </TableCell>
                      <TableCell>
                        {event.created_at
                          ? format(new Date(event.created_at), "MMM d, yyyy")
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <CurrencyDisplay
                          amount={event.amount}
                          sourceCurrency={event.currency}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="default">
                          {(event.metadata?.status as string) || "Processed"}
                        </Badge>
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
