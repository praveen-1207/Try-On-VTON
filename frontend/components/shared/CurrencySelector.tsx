"use client";

import { useCurrency } from "@/hooks/useCurrency";

export function CurrencySelector({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { currency, setCurrency } = useCurrency();
  return (
    <>
      {label && <span className="sr-only">{label}</span>}
      <select
        aria-label={label ?? "Currency"}
        value={currency}
        onChange={(event) => setCurrency(event.target.value)}
        className={`h-9 rounded-md border border-border bg-card px-3 text-sm ${className ?? ""}`}
      >
        <option value="USD">USD</option>
        <option value="EUR">EUR</option>
        <option value="GBP">GBP</option>
        <option value="INR">INR</option>
      </select>
    </>
  );
}
