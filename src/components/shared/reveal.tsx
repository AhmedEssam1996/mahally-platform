"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  style?: CSSProperties;
}

/**
 * Fades content in as it scrolls into view. Server-rendered content stays
 * visible; only elements that start below the fold are hidden, then revealed.
 */
export function Reveal({ children, as: Tag = "div", className = "", delay = 0, style }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; // already on screen
    setState("hidden");
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
          // hand control back to the element's own hover/transition styles
          timer = window.setTimeout(() => setState("static"), 900 + delay);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [delay]);

  const cls = state === "static" ? "" : `reveal ${state === "shown" ? "is-visible" : ""}`;
  return (
    <Tag ref={ref} className={`${cls} ${className}`} style={{ ...style, transitionDelay: delay ? `${delay}ms` : undefined }}>
      {children}
    </Tag>
  );
}
