"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
}

export function FormField({ label, error, hint, icon, type = "text", className, ...props }: FormFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-ink">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted" aria-hidden="true">
            {icon}
          </span>
        )}
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-xl border bg-white text-base text-ink sm:text-[15px] outline-none transition placeholder:text-muted/60 focus:ring-4 ${
            icon ? "pr-11" : "pr-4"
          } ${isPassword ? "pl-12" : "pl-4"} ${
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
              : "border-line hover:border-brand/40 focus:border-brand focus:ring-brand/10"
          }`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 left-1.5 my-auto grid size-9 place-items-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink"
            aria-label={visible ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-rose-600">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
