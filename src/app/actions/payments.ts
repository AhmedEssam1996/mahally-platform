"use server";

import { revalidatePath } from "next/cache";
import { pricingPlans } from "@/data/pricing/plans";
import { isAdminEmail } from "@/lib/admin";
import { countPendingForUser, createPayment, getPayment, reviewPaymentRecord } from "@/lib/db";
import { saveReceipt } from "@/lib/receipts";
import { getCurrentUser } from "@/lib/session";

export interface PaymentFormState {
  ok?: boolean;
  message?: string;
  errors?: { receipt?: string; plan?: string; note?: string };
}

export async function submitPayment(_prev: PaymentFormState, fd: FormData): Promise<PaymentFormState> {
  const user = await getCurrentUser();
  if (!user) return { message: "انتهت جلستك. سجّل دخولك تاني." };

  const planId = typeof fd.get("planId") === "string" ? (fd.get("planId") as string) : "";
  const plan = pricingPlans.find((p) => p.id === planId);
  if (!plan) return { errors: { plan: "اختار الباقة الأول." } };

  const note = (typeof fd.get("note") === "string" ? (fd.get("note") as string) : "").trim().slice(0, 200);

  if ((await countPendingForUser(user.id)) >= 3) {
    return { message: "عندك 3 إيصالات لسه قيد المراجعة. استنى لما نراجعهم." };
  }

  const file = fd.get("receipt");
  if (!(file instanceof File)) return { errors: { receipt: "اختار صورة التحويل." } };
  const saved = await saveReceipt(file);
  if (!saved.ok) return { errors: { receipt: saved.error } };

  await createPayment({ userId: user.id, planId: plan.id, amount: plan.price, fileName: saved.fileName, mime: saved.mime, note });
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "استلمنا إثبات الدفع ✓ هنراجعه ونأكدلك في أقرب وقت." };
}

async function review(fd: FormData, decision: "approved" | "rejected"): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !isAdminEmail(user.email)) return;
  const id = Number(fd.get("id"));
  const adminNote = (typeof fd.get("adminNote") === "string" ? (fd.get("adminNote") as string) : "").trim().slice(0, 200);
  if (!Number.isInteger(id) || !(await getPayment(id))) return;
  await reviewPaymentRecord(id, decision, adminNote);
  revalidatePath("/dashboard", "layout");
}

export async function approvePayment(fd: FormData): Promise<void> {
  await review(fd, "approved");
}

export async function rejectPayment(fd: FormData): Promise<void> {
  await review(fd, "rejected");
}
