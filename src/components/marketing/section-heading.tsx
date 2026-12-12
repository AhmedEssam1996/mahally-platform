interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  centered?: boolean;
  dark?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
  dark = false,
}: SectionHeadingProps) {
  return (
    <div className={`max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p className={`mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold ${dark ? "bg-lime/15 text-lime" : "bg-brand-soft text-brand"}`}>
          <span className={`size-1.5 rounded-full ${dark ? "bg-lime" : "bg-brand"}`} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2 className={`text-3xl font-black leading-tight tracking-tight sm:text-4xl ${dark ? "text-white" : "text-ink"}`}>
        {title}
      </h2>
      {description && <p className={`mt-4 leading-8 ${dark ? "text-white/65" : "text-muted"}`}>{description}</p>}
    </div>
  );
}
