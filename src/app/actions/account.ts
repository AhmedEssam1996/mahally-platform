"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { pricingPlans } from "@/data/pricing/plans";
import { getPasswordHash, updateUserPassword, updateUserPlan, updateUserProfile } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export interface FormResult {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
}

const text = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

export async function updateProfile(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const user = await getCurrentUser();
  if (!user) return { message: "انتهت جلستك. سجّل دخولك تاني." };
  const name = text(fd, "name");
  const businessName = text(fd, "businessName");
  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) errors.name = "اكتب اسمك (2–80 حرف).";
  if (businessName.length > 100) errors.businessName = "اسم النشاط طويل جداً.";
  if (Object.keys(errors).length) return { errors };
  await updateUserProfile(user.id, name, businessName);
  revalidatePath("/", "layout");
  return { ok: true, message: "تم حفظ بياناتك." };
}

export async function changePassword(_prev: FormResult, fd: FormData): Promise<FormResult> {
  const user = await getCurrentUser();
  if (!user) return { message: "انتهت جلستك. سجّل دخولك تاني." };
  const current = (fd.get("current") as string) ?? "";
  const next = (fd.get("next") as string) ?? "";
  const confirm = (fd.get("confirm") as string) ?? "";
  const errors: Record<string, string> = {};
  const hash = await getPasswordHash(user.id);
  if (!hash || !(await bcrypt.compare(current.slice(0, 72), hash))) errors.current = "كلمة السر الحالية غير صحيحة.";
  if (next.length < 8 || next.length > 72) errors.next = "كلمة السر الجديدة لازم تكون 8–72 حرف.";
  else if (!/[A-Za-z؀-ۿ]/.test(next) || !/\d/.test(next)) errors.next = "استخدم حروف وأرقام مع بعض.";
  if (next !== confirm) errors.confirm = "كلمتين السر مش متطابقين.";
  if (Object.keys(errors).length) return { errors };
  await updateUserPassword(user.id, await bcrypt.hash(next, 12));
  return { ok: true, message: "تم تغيير كلمة السر." };
}

export async function choosePlan(planId: string | null): Promise<FormResult> {
  const user = await getCurrentUser();
  if (!user) return { message: "انتهت جلستك. سجّل دخولك تاني." };
  if (planId !== null && !pricingPlans.some((p) => p.id === planId)) return { message: "باقة غير معروفة." };
  await updateUserPlan(user.id, planId);
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: planId ? "تم اختيار الباقة." : "تم إلغاء اختيار الباقة." };
}
