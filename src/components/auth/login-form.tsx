"use client";

import { useActionState } from "react";
import { AlertCircle, Lock, Mail } from "lucide-react";
import { login, type AuthFormState } from "@/app/actions/auth";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState<AuthFormState, FormData>(login, {});

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.message && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-semibold text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          {state.message}
        </div>
      )}
      <input type="hidden" name="next" value={next ?? ""} />
      <FormField
        label="البريد الإلكتروني"
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        placeholder="you@example.com"
        defaultValue={state.values?.email}
        icon={<Mail size={18} />}
        required
      />
      <FormField
        label="كلمة السر"
        name="password"
        type="password"
        dir="ltr"
        autoComplete="current-password"
        placeholder="••••••••"
        icon={<Lock size={18} />}
        required
      />
      <SubmitButton pendingText="جاري تسجيل الدخول…">تسجيل الدخول</SubmitButton>
    </form>
  );
}
