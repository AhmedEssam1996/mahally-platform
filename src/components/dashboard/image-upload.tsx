"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { Camera, ImagePlus, LoaderCircle, X } from "lucide-react";
import { uploadSiteImage } from "@/app/actions/media";
import { compressImage } from "@/lib/compress-image";

function useUploader(onUploaded: (url: string) => void, keepPng = false) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handle(files: FileList | null) {
    const file = files?.[0];
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const small = await compressImage(file, { keepPng });
      if (small.size > 4 * 1024 * 1024) {
        setError("الصورة كبيرة جداً، جرّب صورة تانية.");
        return;
      }
      const fd = new FormData();
      fd.set("image", small);
      const res = await uploadSiteImage(fd);
      if (res.ok) onUploaded(res.url);
      else setError(res.error);
    } catch {
      setError("حصلت مشكلة في الرفع. اتأكد من النت وجرّب تاني.");
    } finally {
      setBusy(false);
    }
  }

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      className="sr-only"
      tabIndex={-1}
      onChange={(e) => handle(e.target.files)}
    />
  );
  return { inputRef, busy, error, input, open: () => inputRef.current?.click() };
}

/** A button that uploads one image and returns its URL. */
export function ImageUploadButton({
  onUploaded,
  label = "ارفع صورة من جهازك",
  keepPng,
  className = "",
}: {
  onUploaded: (url: string) => void;
  label?: string;
  keepPng?: boolean;
  className?: string;
}) {
  const u = useUploader(onUploaded, keepPng);
  return (
    <div className={className}>
      {u.input}
      <button
        type="button"
        onClick={u.open}
        disabled={u.busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand/30 bg-brand-soft/40 px-4 py-3.5 text-sm font-extrabold text-brand transition hover:border-brand hover:bg-brand-soft disabled:opacity-60"
      >
        {u.busy ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <Camera size={18} aria-hidden="true" />}
        {u.busy ? "جاري رفع الصورة…" : label}
      </button>
      {u.error && <p role="alert" className="mt-1.5 text-xs font-bold text-rose-600">{u.error}</p>}
    </div>
  );
}

/** A square tile: shows the image (tap to replace) or an "add photo" placeholder. */
export function ImageTile({
  url,
  onChange,
  label = "أضف صورة",
  className = "size-28",
  children,
}: {
  url: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  const u = useUploader(onChange);
  return (
    <div className={`relative shrink-0 ${className}`}>
      {u.input}
      <button
        type="button"
        onClick={u.open}
        disabled={u.busy}
        aria-label={url ? "تغيير الصورة" : label}
        className={`group relative size-full overflow-hidden rounded-2xl border-2 transition ${
          url ? "border-transparent" : "border-dashed border-brand/30 bg-brand-soft/40 hover:border-brand"
        }`}
      >
        {url ? (
          <>
            <Image src={url} alt="" fill sizes="160px" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-[11px] font-bold text-white opacity-90">تغيير</span>
          </>
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-1.5 text-brand">
            <ImagePlus size={24} aria-hidden="true" />
            <span className="text-[11px] font-extrabold">{label}</span>
          </span>
        )}
        {u.busy && (
          <span className="absolute inset-0 grid place-items-center bg-white/80">
            <LoaderCircle size={22} className="animate-spin text-brand" aria-hidden="true" />
          </span>
        )}
      </button>
      {url && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="شيل الصورة"
          className="absolute -left-2 -top-2 grid size-7 place-items-center rounded-full bg-white text-rose-600 shadow-card ring-1 ring-line"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
      {u.error && <p role="alert" className="mt-1 text-[11px] font-bold text-rose-600">{u.error}</p>}
      {children}
    </div>
  );
}
