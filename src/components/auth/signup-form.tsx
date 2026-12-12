"use client";

import { useActionState } from "react";
import { AlertCircle, Lock, Mail, Store, User } from "lucide-react";
import { signup, type AuthFormState } from "@/app/actions/auth";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";

export function SignupForm({ plan }: { plan?: string }) {
  const [state, action] = useActionState<AuthFormState, FormData>(signup, {});
  const e = state.errors ?? {};

  return (
    <form action={action} className="space-y-5" noValidate>
      {plan && <input type="hidden" name="plan" value={plan} />}
      {state.message && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-semibold text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          {state.message}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="اسمك"
          name="name"
          autoComplete="name"
          placeholder="مثلاً: أحمد محمد"
          defaultValue={state.values?.name}
          error={e.name}
          icon={<User size={18} />}
          required
        />
        <FormField
          label="اسم النشاط (اختياري)"
          name="businessName"
          autoComplete="organization"
          placeholder="مثلاً: أناقة ستور"
          defaultValue={state.values?.businessName}
          error={e.businessName}
          icon={<Store size={18} />}
        />
      </div>
      <FormField
        label="البريد الإلكتروني"
        name="email"
        type="email"
        dir="ltr"
        autoComplete="email"
        placeholder="you@example.com"
        defaultValue={state.values?.email}
        error={e.email}
        icon={<Mail size={18} />}
        required
      />
      <FormField
        label="كلمة السر"
        name="password"
        type="password"
        dir="ltr"
        autoComplete="new-password"
        placeholder="8 حروف على الأقل"
        hint="8 حروف على الأقل، فيها حروف وأرقام."
        error={e.password}
        icon={<Lock size={18} />}
        required
      />
      <SubmitButton pendingText="جاري إنشاء الحساب…">إنشاء الحساب</SubmitButton>
    </form>
  );
}
