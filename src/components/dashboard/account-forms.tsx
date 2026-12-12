"use client";

import { useActionState } from "react";
import { CheckCircle2, KeyRound, LoaderCircle, Lock, Store, User } from "lucide-react";
import { useFormStatus } from "react-dom";
import { changePassword, updateProfile, type FormResult } from "@/app/actions/account";
import { FormField } from "@/components/auth/form-field";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="button-primary disabled:opacity-60">
      {pending && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />} {label}
    </button>
  );
}

function Notice({ state }: { state: FormResult }) {
  if (!state.message) return null;
  return (
    <p role="status" className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${state.ok ? "bg-brand-soft text-brand" : "bg-rose-50 text-rose-700"}`}>
      {state.ok && <CheckCircle2 size={17} aria-hidden="true" />} {state.message}
    </p>
  );
}

export function ProfileForm({ name, businessName, email }: { name: string; businessName: string; email: string }) {
  const [state, action] = useActionState<FormResult, FormData>(updateProfile, {});
  return (
    <form action={action} className="space-y-5">
      <Notice state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="الاسم" name="name" defaultValue={name} error={state.errors?.name} icon={<User size={18} />} required />
        <FormField label="اسم النشاط" name="businessName" defaultValue={businessName} error={state.errors?.businessName} icon={<Store size={18} />} />
      </div>
      <div>
        <p className="mb-2 text-sm font-bold text-ink">البريد الإلكتروني</p>
        <p className="flex h-12 items-center rounded-xl border border-line bg-canvas px-4 text-muted" dir="ltr">{email}</p>
      </div>
      <Submit label="حفظ البيانات" />
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState<FormResult, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-5" key={state.ok ? "done" : "form"}>
      <Notice state={state} />
      <FormField label="كلمة السر الحالية" name="current" type="password" dir="ltr" autoComplete="current-password" error={state.errors?.current} icon={<Lock size={18} />} required />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="كلمة السر الجديدة" name="next" type="password" dir="ltr" autoComplete="new-password" error={state.errors?.next} icon={<KeyRound size={18} />} hint="8 حروف على الأقل، حروف وأرقام." required />
        <FormField label="تأكيد كلمة السر" name="confirm" type="password" dir="ltr" autoComplete="new-password" error={state.errors?.confirm} icon={<KeyRound size={18} />} required />
      </div>
      <Submit label="تغيير كلمة السر" />
    </form>
  );
}
