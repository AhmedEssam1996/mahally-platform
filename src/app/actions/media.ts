"use server";

import { addMedia, countMediaForUser } from "@/lib/db";
import { saveImage } from "@/lib/receipts";
import { getCurrentUser } from "@/lib/session";

const MAX_IMAGES_PER_USER = 150;

export type UploadImageResult = { ok: true; url: string } | { ok: false; error: string };

export async function uploadSiteImage(fd: FormData): Promise<UploadImageResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "انتهت جلستك. سجّل دخولك تاني." };
  if ((await countMediaForUser(user.id)) >= MAX_IMAGES_PER_USER) {
    return { ok: false, error: "وصلت للحد الأقصى للصور. كلمنا لو محتاج أكتر." };
  }
  const file = fd.get("image");
  if (!(file instanceof File)) return { ok: false, error: "اختار صورة." };
  const saved = await saveImage(file, "media");
  if (!saved.ok) return saved;
  await addMedia(user.id, saved.fileName);
  return { ok: true, url: `/api/media/${saved.fileName}` };
}
