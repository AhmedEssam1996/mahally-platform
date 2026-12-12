"use client";

import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

const base =
  "w-full rounded-xl border bg-white px-4 text-base text-ink sm:text-[15px] outline-none transition placeholder:text-muted/50 focus:ring-4";
const ok = "border-line hover:border-brand/40 focus:border-brand focus:ring-brand/10";
const bad = "border-rose-300 focus:border-rose-400 focus:ring-rose-100";

interface Common {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
}

export function TextInput({ label, hint, error, className, ...props }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink">{label}</label>
      <input id={id} aria-invalid={error ? true : undefined} className={`${base} h-11 ${error ? bad : ok}`} {...props} />
      {error ? <p className="mt-1 text-xs font-bold text-rose-600">{error}</p> : hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function TextArea({ label, hint, error, className, ...props }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink">{label}</label>
      <textarea id={id} aria-invalid={error ? true : undefined} className={`${base} min-h-24 resize-y py-3 leading-7 ${error ? bad : ok}`} {...props} />
      {error ? <p className="mt-1 text-xs font-bold text-rose-600">{error}</p> : hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
