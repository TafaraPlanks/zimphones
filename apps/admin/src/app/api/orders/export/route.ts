import { NextResponse, type NextRequest } from "next/server";
import { listAdminOrders } from "@zimphones/firebase-admin";
import type { Availability } from "@zimphones/types";
import { requireAdminApiSession } from "@/lib/session";
export async function GET(request: NextRequest) {
  try {
    await requireAdminApiSession();
    const p = request.nextUrl.searchParams;
    const availability = p.get("availability");
    const orders = await listAdminOrders({
      search: p.get("search") ?? undefined,
      status: p.get("status") ?? undefined,
      depositStatus: p.get("depositStatus") ?? undefined,
      availability:
        availability === "IN_STOCK" || availability === "ORDER_FROM_CHINA"
          ? (availability as Availability)
          : undefined,
      dateFrom: parseDate(p.get("dateFrom")),
      dateTo: parseDate(p.get("dateTo")),
      limit: 1000,
    });
    const headers = [
      "Order reference",
      "Created",
      "Customer",
      "WhatsApp",
      "Town/Area",
      "Phone",
      "Storage",
      "Colour",
      "Condition",
      "Availability",
      "Price cents",
      "Deposit percentage",
      "Deposit cents",
      "Deposit status",
      "Balance cents",
      "Balance status",
      "Order status",
      "Deposit transaction reference",
      "Balance transaction reference",
    ];
    const rows = orders.map((order) => [
      order.orderReference,
      dateString(order.createdAt),
      order.customerName,
      order.customerWhatsAppNormalized,
      order.townOrArea,
      order.productSnapshot.modelName,
      order.productSnapshot.storage,
      order.productSnapshot.color,
      order.productSnapshot.condition,
      order.productSnapshot.availability,
      order.priceCents,
      order.depositPercentage,
      order.depositAmountCents,
      order.depositStatus,
      order.balanceAmountCents,
      order.balanceStatus,
      order.status,
      order.depositTransactionReference ?? "",
      order.balanceTransactionReference ?? "",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    return new NextResponse(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="zimphones-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
        "cache-control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Authentication required." },
      { status: 401 },
    );
  }
}
function csvCell(value: unknown) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
function parseDate(value: string | null) {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
function dateString(value: unknown) {
  if (value && typeof value === "object" && "toDate" in value)
    return (value as { toDate: () => Date }).toDate().toISOString();
  return value instanceof Date ? value.toISOString() : String(value ?? "");
}
