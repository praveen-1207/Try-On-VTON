"use client";

import { useCurrencyContext } from "@/components/providers/CurrencyProvider";

export function useCurrency() {
  return useCurrencyContext();
}
