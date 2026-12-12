import "server-only";
import crypto from "node:crypto";
import { readFile, saveFile } from "@/lib/storage";

// Vercel rejects request bodies over 4.5 MB, so stay under it (images are shrunk in the browser first)
export const MAX_RECEIPT_BYTES = 4 * 1024 * 1024; // 4 MB


/** Identify the real image type from the file's first bytes (never trust the extension). */
function sniff(buf: Uint8Array): { mime: string; ext: string } | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { mime: "image/png", ext: "png" };
  const ascii = (a: number, b: number) => String.fromCharCode(...buf.slice(a, b));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}

export type SaveResult = { ok: true; fileName: string; mime: string } | { ok: false; error: string };

export async function saveReceipt(file: File): Promise<SaveResult> {
  return saveImage(file, "receipts");
}

export async function saveImage(file: File, kind: "receipts" | "media"): Promise<SaveResult> {
  if (!file || file.size === 0) return { ok: false, error: kind === "receipts" ? "اختار صورة التحويل." : "اختار صورة." };
  if (file.size > MAX_RECEIPT_BYTES) return { ok: false, error: "الصورة أكبر من 4 ميجا." };
  const buf = new Uint8Array(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) return { ok: false, error: "الملف لازم يكون صورة JPG أو PNG أو WEBP." };

  const fileName = `${crypto.randomUUID()}.${type.ext}`;
  await saveFile(kind, fileName, buf, type.mime);
  return { ok: true, fileName, mime: type.mime };
}

export const UPLOADED_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

export async function readReceipt(fileName: string): Promise<Uint8Array | null> {
  return readImage(fileName, "receipts");
}

export async function readImage(fileName: string, kind: "receipts" | "media"): Promise<Uint8Array | null> {
  // only names we generated ourselves: uuid.ext, so no path tricks are possible
  if (!UPLOADED_NAME.test(fileName)) return null;
  return readFile(kind, fileName);
}
