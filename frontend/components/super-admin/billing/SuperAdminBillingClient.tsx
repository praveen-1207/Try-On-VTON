"use client";

import { useMemo } from "react";
import { CurrencySelector } from "@/components/shared/CurrencySelector";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { useCurrency } from "@/hooks/useCurrency";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InvoiceActions } from "@/components/super-admin/billing/InvoiceActions";
import type { Tenant } from "@/types";

interface Invoice {
  tenant: Tenant & { pricing_plans?: { name: string } | null };
  usage: number;
  rate: number;
  amount: number;
  currency: string;
  status: "unpaid" | "paid" | "no_invoice";
}

interface SuperAdminBillingClientProps {
  invoices: Invoice[];
}

function statusBadge(status: string) {
  switch (status) {
    case "paid":
      return <Badge variant="default">Paid</Badge>;
    case "unpaid":
      return <Badge variant="destructive">Unpaid</Badge>;
    default:
      return <Badge variant="secondary">No Invoice</Badge>;
  }
}

export function SuperAdminBillingClient({ invoices }: SuperAdminBillingClientProps) {
  const { convert } = useCurrency();

  const totals = useMemo(() => {
    let invoiced = 0;
    let paid = 0;
    let due = 0;
    let unpaid = 0;
    for (const invoice of invoices) {
      const amount = convert(invoice.amount, invoice.currency);
      if (invoice.status !== "no_invoice") invoiced += amount;
      if (invoice.status === "paid") paid += amount;
      if (invoice.status === "unpaid") {
        due += amount;
        unpaid += 1;
      }
    }
    return { invoiced, paid, due, unpaid };
  }, [invoices, convert]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-heading text-[32px] font-semibold">Billing & Invoices</h1>
          <p className="text-muted-foreground">
            Manage tenant invoices, payments, and outstanding balances.
          </p>
        </div>
        <CurrencySelector label="Display currency" className="sm:w-[180px]" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <CurrencyDisplay amount={totals.invoiced} />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <CurrencyDisplay amount={totals.paid} />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <CurrencyDisplay amount={totals.due} />
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unpaid Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.unpaid}</div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tenant</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead className="text-right">Usage</TableHead>
              <TableHead className="text-right">Rate</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.tenant.id} className="transition-colors">
                <TableCell className="font-medium">{invoice.tenant.name}</TableCell>
                <TableCell>
                  {invoice.tenant.pricing_plans?.name || "-"}
                </TableCell>
                <TableCell className="text-right">{invoice.usage}</TableCell>
                <TableCell className="text-right">
                  <CurrencyDisplay amount={invoice.rate} sourceCurrency={invoice.currency} />
                </TableCell>
                <TableCell className="text-right font-medium">
                  <CurrencyDisplay amount={invoice.amount} sourceCurrency={invoice.currency} />
                </TableCell>
                <TableCell>{statusBadge(invoice.status)}</TableCell>
                <TableCell className="text-right">
                  <InvoiceActions
                    tenantId={invoice.tenant.id}
                    status={invoice.status}
                    amount={invoice.amount}
                    currency={invoice.currency}
                    usage={invoice.usage}
                    rate={invoice.rate}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
