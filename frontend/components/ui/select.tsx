"use client";

import {
  createContext,
  useContext,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

interface SelectContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}

const SelectContext = createContext<SelectContextValue>({});

export function Select({
  value,
  defaultValue,
  onValueChange,
  children,
  disabled,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;

  return (
    <SelectContext.Provider
      value={{
        value: currentValue,
        onValueChange: (nextValue) => {
          if (value === undefined) setInternalValue(nextValue);
          onValueChange?.(nextValue);
        },
        disabled,
      }}
    >
      {children}
    </SelectContext.Provider>
  );
}

export function SelectTrigger({
  className,
  children,
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("relative", className)}>{children}</div>
  );
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const context = useContext(SelectContext);
  return <span data-select-value={context.value}>{context.value ?? placeholder}</span>;
}

export function SelectContent({ children }: { children: ReactNode }) {
  const context = useContext(SelectContext);
  return (
    <select
      className="h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
      value={context.value ?? ""}
      disabled={context.disabled}
      onChange={(event) => context.onValueChange?.(event.target.value)}
      aria-label="Select"
    >
      {children}
    </select>
  );
}

export function SelectItem({
  value,
  children,
  disabled,
}: {
  value: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <option value={value} disabled={disabled}>
      {children}
    </option>
  );
}
