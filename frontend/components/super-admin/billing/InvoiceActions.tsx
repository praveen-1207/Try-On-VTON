"use client";

export function InvoiceActions({
  invoiceId,
  tenantId,
  status,
  amount,
  currency,
  usage,
  rate,
}: {
  invoiceId?: string;
  tenantId?: string;
  status?: "unpaid" | "paid" | "no_invoice";
  amount?: number;
  currency?: string;
  usage?: number;
  rate?: number;
}) {
  return (
    <span className="text-xs text-muted-foreground">
      {invoiceId ?? tenantId ?? "Invoice"}
    </span>
  );
}
