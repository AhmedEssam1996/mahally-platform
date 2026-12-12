import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { getPayment } from "@/lib/db";
import { readReceipt } from "@/lib/receipts";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

// Receipt images are private: only the customer who uploaded one, or an admin, can open it.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const payment = Number.isInteger(Number(id)) ? await getPayment(Number(id)) : undefined;
  if (!payment || (payment.userId !== user.id && !isAdminEmail(user.email))) {
    return new NextResponse("Not found", { status: 404 });
  }

  const file = await readReceipt(payment.fileName);
  if (!file) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(new Uint8Array(file), {
    headers: {
      "Content-Type": payment.mime,
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
    },
  });
}
