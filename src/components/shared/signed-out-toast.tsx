"use client";

import { CheckCircle2, X } from "lucide-react";
import { useEffect, useState } from "react";

export function SignedOutToast() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("signed_out") !== "1") return;
    setShow(true);
    url.searchParams.delete("signed_out");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    const t = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;
  return (
    <div role="status" className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 animate-fade-up items-center gap-3 rounded-2xl bg-ink px-5 py-3.5 text-sm font-bold text-white shadow-soft">
      <CheckCircle2 size={18} className="text-lime" aria-hidden="true" />
      تم تسجيل خروجك بنجاح
      <button type="button" onClick={() => setShow(false)} aria-label="إغلاق" className="mr-2 text-white/60 hover:text-white">
        <X size={16} />
      </button>
    </div>
  );
}
