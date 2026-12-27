"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface CurrencyContextValue {
  currency: string;
  setCurrency: (currency: string) => void;
  convert: (value: number, currency?: string) => number;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "USD",
  setCurrency: () => undefined,
  convert: (value: number) => value,
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState("USD");
  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        convert: (value: number) => value,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrencyContext() {
  return useContext(CurrencyContext);
}
