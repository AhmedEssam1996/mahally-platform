"use client";

import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, pendingText }: { children: string; pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="button-primary h-12 w-full disabled:cursor-wait disabled:opacity-80">
      {pending ? (
        <>
          <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> {pendingText}
        </>
      ) : (
        <>
          {children} <ArrowLeft size={17} aria-hidden="true" />
        </>
      )}
    </button>
  );
}
