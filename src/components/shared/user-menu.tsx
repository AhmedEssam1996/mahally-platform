"use client";

import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/app/actions/auth";

export interface MenuUser {
  name: string;
  email: string;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}

export function UserMenu({ user, compact = false }: { user: MenuUser; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-3 pr-1 shadow-card transition hover:border-brand/40"
      >
        <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-sm font-black text-white">
          {initials(user.name)}
        </span>
        {!compact && <span className="max-w-[120px] truncate text-sm font-bold text-ink">{user.name}</span>}
        <ChevronDown size={16} className={`text-muted transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-64 animate-fade-up overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-soft"
        >
          <div className="border-b border-line px-3 py-3">
            <p className="truncate font-extrabold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted" dir="ltr">{user.email}</p>
          </div>
          <Link
            href="/dashboard/"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink hover:bg-canvas"
          >
            <LayoutDashboard size={17} className="text-brand" aria-hidden="true" /> لوحة التحكم
          </Link>
          <form action={logout}>
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-50"
            >
              <LogOut size={17} aria-hidden="true" /> تسجيل الخروج
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
