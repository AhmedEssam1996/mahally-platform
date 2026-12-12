"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, ImageUp, LoaderCircle, Receipt, Upload, X } from "lucide-react";
import { submitPayment, type PaymentFormState } from "@/app/actions/payments";
import { compressImage } from "@/lib/compress-image";

const MAX = 4 * 1024 * 1024;

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} className="button-primary w-full !py-4 text-base disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
      {pending ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />}
      {pending ? "جاري الرفع…" : "ارفع إثبات الدفع"}
    </button>
  );
}

export function ReceiptUpload({ planId, planName, amountText }: { planId: string | null; planName?: string; amountText?: string }) {
  const [state, action] = useActionState<PaymentFormState, FormData>(submitPayment, {});
  const [preview, setPreview] = useState<{ url: string; name: string; size: string } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [prepared, setPrepared] = useState<File | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [formKey, setFormKey] = useState(0);
  // the server's error belongs to the last attempt; hide it once a new file is picked
  const [dismissed, setDismissed] = useState<PaymentFormState | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // after a successful upload, clear the form for the next one
  useEffect(() => {
    if (state.ok) {
      setPreview((p) => {
        if (p) URL.revokeObjectURL(p.url);
        return null;
      });
      setPrepared(null);
      setFormKey((k) => k + 1);
    }
  }, [state]);

  async function choose(files: FileList | null) {
    setLocalError(null);
    setDismissed(state);
    const original = files?.[0];
    if (!original) return;
    if (!original.type.startsWith("image/") && !/\.(heic|heif)$/i.test(original.name)) {
      setLocalError("اختار صورة (سكرين شوت أو صورة من الكاميرا).");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    // phone photos are often 4–8 MB: shrink them so they upload fast and fit the limit
    setPreparing(true);
    const file = await compressImage(original, { maxDim: 2200, quality: 0.88 });
    setPreparing(false);
    if (file.size > MAX) {
      setLocalError("الصورة كبيرة جداً. خد سكرين شوت للتحويل بدلها.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (preview) URL.revokeObjectURL(preview.url);
    setPrepared(file);
    setPreview({
      url: URL.createObjectURL(file),
      name: original.name,
      size: file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`,
    });
  }

  function clear() {
    if (preview) URL.revokeObjectURL(preview.url);
    setPreview(null);
    setPrepared(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const serverError = dismissed === state ? undefined : state.errors?.receipt ?? state.errors?.plan;
  const error = localError ?? serverError;

  return (
    <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><Receipt size={22} aria-hidden="true" /></span>
        <div>
          <p className="text-xs font-extrabold text-brand">الخطوة الأخيرة</p>
          <h2 className="mt-1 text-xl font-black text-ink">ارفع صورة تثبت الدفع</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            {planId ? <>بعد ما تحوّل {amountText ? <strong className="text-ink">{amountText}</strong> : "قيمة الباقة"} قيمة {planName}، ارفع سكرين شوت أو صورة للتحويل.</> : "اختار باقتك من فوق الأول، وبعدها ارفع صورة التحويل هنا."}
          </p>
        </div>
      </div>

      {state.ok && state.message && (
        <div role="status" className="mt-6 flex animate-fade-up items-center gap-3 rounded-2xl border border-brand/20 bg-brand-soft p-4 text-sm font-bold text-brand">
          <CheckCircle2 size={20} aria-hidden="true" /> {state.message}
        </div>
      )}
      {!state.ok && state.message && (
        <div role="alert" className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
          <AlertCircle size={20} aria-hidden="true" /> {state.message}
        </div>
      )}

      <form
        key={formKey}
        action={(fd) => {
          if (prepared) fd.set("receipt", prepared); // send the compressed copy
          action(fd);
        }}
        className="mt-6 space-y-5"
      >
        <input type="hidden" name="planId" value={planId ?? ""} />

        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (inputRef.current && e.dataTransfer.files.length) {
              inputRef.current.files = e.dataTransfer.files;
              choose(e.dataTransfer.files);
            }
          }}
          className={`relative flex min-h-56 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed p-6 text-center transition ${
            !planId ? "pointer-events-none opacity-50" : ""
          } ${dragging ? "border-brand bg-brand-soft" : error ? "border-rose-300 bg-rose-50/40" : preview ? "border-brand/40 bg-canvas" : "border-line bg-canvas/60 hover:border-brand/50 hover:bg-brand-soft/40"}`}
        >
          <input
            ref={inputRef}
            type="file"
            name="receipt"
            accept="image/*"
            className="sr-only"
            onChange={(e) => choose(e.target.files)}
            disabled={!planId}
            aria-describedby="receipt-help"
          />
          {preparing ? (
            <span className="flex flex-col items-center gap-3 text-brand">
              <LoaderCircle size={28} className="animate-spin" aria-hidden="true" />
              <span className="text-sm font-bold">بنجهز الصورة…</span>
            </span>
          ) : preview ? (
            <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:text-right">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview.url} alt="معاينة صورة التحويل" className="max-h-56 w-auto rounded-2xl border border-line bg-white object-contain shadow-card" />
              <div className="flex-1">
                <p className="flex items-center justify-center gap-2 font-extrabold text-brand sm:justify-start"><CheckCircle2 size={18} aria-hidden="true" /> الصورة جاهزة للرفع</p>
                <p className="mt-1 truncate text-sm text-muted" dir="ltr">{preview.name} · {preview.size}</p>
                <button type="button" onClick={(e) => { e.preventDefault(); clear(); }} className="mt-3 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50">
                  <X size={15} aria-hidden="true" /> اختار صورة تانية
                </button>
              </div>
            </div>
          ) : (
            <>
              <span className="grid size-16 place-items-center rounded-2xl bg-white text-brand shadow-card"><ImageUp size={28} aria-hidden="true" /></span>
              <p className="mt-4 font-extrabold text-ink">اسحب الصورة هنا أو <span className="text-brand underline underline-offset-4">اختار من جهازك</span></p>
              <p id="receipt-help" className="mt-1.5 text-xs text-muted">سكرين شوت التحويل أو صورة من الكاميرا</p>
            </>
          )}
        </label>
        {error && <p role="alert" className="-mt-2 text-sm font-bold text-rose-600">{error}</p>}

        <div>
          <label htmlFor="receipt-note" className="mb-1.5 block text-sm font-bold text-ink">رقم المحوِّل أو رقم العملية (اختياري)</label>
          <input
            id="receipt-note"
            name="note"
            maxLength={200}
            disabled={!planId}
            placeholder="بيساعدنا نلاقي التحويل أسرع"
            className="h-12 w-full rounded-xl border border-line bg-white px-4 text-base outline-none sm:text-[15px] transition placeholder:text-muted/60 hover:border-brand/40 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:opacity-50"
          />
        </div>

        <SubmitButton disabled={!planId || !preview} />
      </form>
    </section>
  );
}
