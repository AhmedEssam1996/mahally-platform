import { MessageCircle } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { createWhatsAppUrl } from "@/lib/whatsapp";

interface WhatsAppLinkProps {
  number?: string;
  message: string;
  label: string;
  className?: string;
  icon?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}

export function WhatsAppLink({
  number,
  message,
  label,
  className = "",
  icon = true,
  style,
  children,
}: WhatsAppLinkProps) {
  const href = createWhatsAppUrl(number, message);

  if (!href) {
    return (
      <span
        aria-label="رقم واتساب غير متاح في بيانات العرض"
        title="أضف رقم واتساب حقيقياً في إعدادات النشاط لتفعيل هذا الرابط"
        className={`${className} cursor-not-allowed opacity-75`}
        style={style}
      >
        {children ?? (
          <>
            {icon && <MessageCircle aria-hidden="true" size={18} />}
            {label}
          </>
        )}
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      aria-label={label}
      style={style}
    >
      {children ?? (
        <>
          {icon && <MessageCircle aria-hidden="true" size={18} />}
          {label}
        </>
      )}
    </a>
  );
}
