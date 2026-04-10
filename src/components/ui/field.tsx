import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({ label, hint, error, required, children }: FieldProps) {
  return (
    <label className="block space-y-2">
      <span className="block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="ml-1 text-[#ef4444]">*</span> : null}
      </span>
      {children}
      {error ? (
        <span className="block text-sm text-rose-600">{error}</span>
      ) : hint ? (
        <span className="block text-sm text-slate-500">{hint}</span>
      ) : null}
    </label>
  );
}
