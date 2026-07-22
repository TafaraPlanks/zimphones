import { NextResponse, type NextRequest } from "next/server";
import { updateOrder } from "@zimphones/firebase-admin";
import { adminOrderUpdateSchema } from "@zimphones/schemas";
import { requireAdminApiSession } from "@/lib/session";
import { hasValidOrigin } from "@/lib/security";
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!hasValidOrigin(request))
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  try {
    const admin = await requireAdminApiSession();
    const { id } = await params;
    const body = (await request.json()) as { data?: unknown };
    const parsed = adminOrderUpdateSchema.safeParse(body.data);
    if (!parsed.success)
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid update." },
        { status: 400 },
      );
    await updateOrder(id, parsed.data, admin);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    return NextResponse.json(
      {
        message:
          code === "ORDER_NOT_FOUND"
            ? "Order not found."
            : code === "UNAUTHORIZED"
              ? "Authentication required."
              : "Could not update the order.",
      },
      {
        status:
          code === "UNAUTHORIZED"
            ? 401
            : code === "ORDER_NOT_FOUND"
              ? 404
              : 500,
      },
    );
  }
}
