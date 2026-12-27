"use client";

export function SearchableSelect({
  value,
  options,
  onValueChange,
  onChange,
  label,
  placeholder,
  disabled,
}: {
  value?: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  onValueChange?: (value: string) => void;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <select
      value={value ?? ""}
      onChange={(event) => {
        onValueChange?.(event.target.value);
        onChange?.(event.target.value);
      }}
      className="h-9 w-full rounded-md border border-border bg-card px-3 text-sm"
      aria-label={placeholder}
      disabled={disabled}
    >
      <option value="" disabled>{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
 </option>
      ))}
    </select>
  );
}
