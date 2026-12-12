// The one number customers transfer payments to.
// Override with NEXT_PUBLIC_PAYMENT_NUMBER if it ever changes.
export const paymentNumber = process.env.NEXT_PUBLIC_PAYMENT_NUMBER || "+201154825381";

/** "+201154825381" -> "+20 115 482 5381" for display */
export function formatPaymentNumber(value = paymentNumber): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length === 12) {
    return `+20 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  return value;
}

/** Local Egyptian format "01154825381", handy for wallet apps */
export function localPaymentNumber(value = paymentNumber): string {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("20") ? `0${digits.slice(2)}` : digits;
}
