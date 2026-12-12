import { useId } from "react";

interface LogoMarkProps {
  className?: string;
  /** "brand" = green tile, "light" = lime tile for dark backgrounds */
  tone?: "brand" | "light";
}

/**
 * Mahally mark: a shop awning over a location pin,
 * i.e. "your local shop" (محلّي) in a single glyph.
 */
export function LogoMark({ className = "size-10", tone = "brand" }: LogoMarkProps) {
  const id = useId().replace(/:/g, "");
  const isLight = tone === "light";
  const awningA = isLight ? "#246b50" : "#d9efaa";
  const awningB = isLight ? "#17211d" : "#ffffff";
  const letter = isLight ? "#17211d" : "#ffffff";

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g-${id}`} x1="6" y1="2" x2="42" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={isLight ? "#e6f5bf" : "#2f8a66"} />
          <stop offset="1" stopColor={isLight ? "#c4e48a" : "#173f30"} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#g-${id})`} />
      {/* awning */}
      <rect x="10" y="10" width="28" height="5" rx="2" fill={awningB} />
      <path d="M10 15h7v1.5a3.5 3.5 0 0 1-7 0Z" fill={awningA} />
      <path d="M17 15h7v1.5a3.5 3.5 0 0 1-7 0Z" fill={awningB} />
      <path d="M24 15h7v1.5a3.5 3.5 0 0 1-7 0Z" fill={awningA} />
      <path d="M31 15h7v1.5a3.5 3.5 0 0 1-7 0Z" fill={awningB} />
      {/* location pin = "local" */}
      <path
        d="M24 40.5s-7.5-7.6-7.5-12.6a7.5 7.5 0 0 1 15 0c0 5-7.5 12.6-7.5 12.6Z"
        fill={letter}
      />
      <circle cx="24" cy="27.9" r="2.9" fill={isLight ? "#c4e48a" : "#246b50"} />
    </svg>
  );
}

interface LogoProps {
  tone?: "brand" | "light";
  showLatin?: boolean;
}

export function Logo({ tone = "brand", showLatin = true }: LogoProps) {
  const isLight = tone === "light";
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark tone={tone} className="size-10 shrink-0 drop-shadow-sm" />
      <span className="leading-none">
        <span className={`block text-[22px] font-black ${isLight ? "text-white" : "text-ink"}`}>
          محلّي
        </span>
        {showLatin && (
          <span
            className={`mt-1 block text-[9.5px] font-bold tracking-[.28em] ${
              isLight ? "text-lime/80" : "text-brand/70"
            }`}
          >
            MAHALLY
          </span>
        )}
      </span>
    </span>
  );
}
