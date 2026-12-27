"use client";

import { formatCurrency } from "@/lib/currency";
import { useCurrency } from "@/hooks/useCurrency";

export function CurrencyDisplay({
  value,
  currency,
  amount,
  sourceCurrency,
}: {
  value?: number;
  currency?: string;
  amount?: number;
  sourceCurrency?: string;
}) {
  const { currency: selectedCurrency } = useCurrency();
  const numericValue = amount ?? value ?? 0;
  return (
    <>
      {formatCurrency(
        numericValue,
        currency ?? sourceCurrency ?? selectedCurrency,
      )}
    </>
  );
}
