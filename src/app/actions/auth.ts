"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createUser, findUserByEmail, updateUserPlan } from "@/lib/db";
import { pricingPlans } from "@/data/pricing/plans";
import { createSession, deleteSession } from "@/lib/session";
import { clearFailures, isRateLimited, recordFailure } from "@/lib/rate-limit";

export interface AuthFormState {
  message?: string;
  errors?: Partial<Record<"name" | "email" | "businessName" | "password", string>>;
  values?: { name?: string; email?: string; businessName?: string };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Used so a login for an unknown email takes as long as a real one.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= bcrypt.hash("mahally-timing-guard", 12));

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function safeNext(value: string): string {
  // only allow redirects inside this site
  return value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard/";
}

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const businessName = field(formData, "businessName");
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";

  const errors: AuthFormState["errors"] = {};
  if (name.length < 2) errors.name = "اكتب اسمك (حرفين على الأقل).";
  if (name.length > 80) errors.name = "الاسم طويل جداً.";
  if (!EMAIL_PATTERN.test(email) || email.length > 254) errors.email = "اكتب بريد إلكتروني صحيح.";
  if (businessName.length > 100) errors.businessName = "اسم النشاط طويل جداً.";
  if (password.length < 8) errors.password = "كلمة السر لازم تكون 8 حروف على الأقل.";
  else if (password.length > 72) errors.password = "كلمة السر طويلة جداً (72 حرف كحد أقصى).";
  else if (!/[A-Za-z؀-ۿ]/.test(password) || !/\d/.test(password))
    errors.password = "استخدم حروف وأرقام مع بعض في كلمة السر.";

  const values = { name, email, businessName };
  if (Object.keys(errors).length) return { errors, values };

  if (await findUserByEmail(email)) {
    return { errors: { email: "فيه حساب مسجل بالبريد ده. جرّب تسجيل الدخول." }, values };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let userId: number;
  try {
    userId = await createUser({ name, email, businessName, passwordHash });
  } catch {
    return { message: "حصلت مشكلة أثناء إنشاء الحساب. حاول تاني.", values };
  }

  await createSession(userId);
  const plan = pricingPlans.find((p) => p.id === field(formData, "plan"));
  if (plan) {
    await updateUserPlan(userId, plan.id);
    redirect("/dashboard/plan/?welcome=1#payment");
  }
  redirect("/dashboard/?welcome=1");
}

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = field(formData, "email").toLowerCase();
  const password = typeof formData.get("password") === "string" ? (formData.get("password") as string) : "";
  const next = safeNext(field(formData, "next"));
  const values = { email };

  if (!EMAIL_PATTERN.test(email) || !password) {
    return { message: "اكتب البريد الإلكتروني وكلمة السر.", values };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limitKey = `${ip}:${email}`;
  if (isRateLimited(limitKey)) {
    return { message: "محاولات كتير غلط. استنى ربع ساعة وجرّب تاني.", values };
  }

  const user = await findUserByEmail(email);
  const valid = await bcrypt.compare(password.slice(0, 72), user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid) {
    recordFailure(limitKey);
    return { message: "البريد الإلكتروني أو كلمة السر غير صحيحة.", values };
  }

  clearFailures(limitKey);
  await createSession(user.id);
  redirect(next);
}

export async function logout() {
  await deleteSession();
  redirect("/?signed_out=1");
}
