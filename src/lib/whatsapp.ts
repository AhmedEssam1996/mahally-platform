// International number without "+": country code first, never a leading 0.
const PHONE_PATTERN = /^[1-9]\d{9,14}$/;

/** "٠١٢" / "۰۱۲" (Arabic-Indic / Persian digits) -> "012" */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/**
 * Accepts what people actually type in Egypt and returns digits for wa.me:
 * "010 1234 5678", "٠١٠١٢٣٤٥٦٧٨", "+20 10...", "0020 10..." -> "2010...".
 */
export function normalizeWhatsAppNumber(value?: string): string | undefined {
  if (!value) return undefined;
  let digits = toLatinDigits(value).replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2); // 0020... -> 20...
  if (/^01[0125]\d{8}$/.test(digits)) digits = `2${digits}`; // Egyptian mobile 01x -> 201x
  return PHONE_PATTERN.test(digits) ? digits : undefined;
}

export function createWhatsAppUrl(
  number: string | undefined,
  message: string,
): string | undefined {
  const normalized = normalizeWhatsAppNumber(number);
  if (!normalized) return undefined;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function getProductInquiry(productName: string): string {
  return `مرحباً، أنا مهتم بمنتج: ${productName}. هل المنتج متاح؟`;
}

export function getServiceInquiry(serviceName: string): string {
  return `مرحباً، أود الاستفسار عن خدمة: ${serviceName}.`;
}

export function getGeneralInquiry(businessName: string): string {
  return `مرحباً، أود الاستفسار عن ${businessName}.`;
}

export const platformWhatsApp = process.env.NEXT_PUBLIC_PLATFORM_WHATSAPP;
