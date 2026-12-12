// Browser-only helper: shrink phone photos before upload so they stay well under the
// 5 MB limit and load fast on customers' phones. Also turns HEIC (where the browser can
// decode it) and other formats into JPEG.
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function compressImage(
  file: File,
  { maxDim = 1600, quality = 0.85, keepPng = false }: { maxDim?: number; quality?: number; keepPng?: boolean } = {},
): Promise<File> {
  if (!file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 900 * 1024 && OK_TYPES.includes(file.type)) {
      bitmap.close();
      return file; // already small and in a supported format
    }
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    const asPng = keepPng && file.type === "image/png";
    if (!asPng) {
      ctx.fillStyle = "#ffffff"; // JPEG has no transparency
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const type = asPng ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
    if (!blob) return file;
    if (blob.size >= file.size && OK_TYPES.includes(file.type)) return file;
    const base = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${base}.${asPng ? "png" : "jpg"}`, { type });
  } catch {
    return file; // browser couldn't decode it; let the server decide
  }
}
