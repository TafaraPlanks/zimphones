import { NextResponse, type NextRequest } from "next/server";
import { deleteOffer, updateOffer } from "@zimphones/firebase-admin";
import { offerInputSchema } from "@zimphones/schemas";
import { requireAdminApiSession } from "@/lib/session";
import { hasValidOrigin } from "@/lib/security";
import { revalidateStorefront } from "@/lib/revalidate-storefront";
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
    const parsed = offerInputSchema.safeParse(body.data);
    if (!parsed.success)
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid offer." },
        { status: 400 },
      );
    await updateOffer(id, parsed.data, admin);
    await revalidateStorefront(["catalogue"]);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return response(error);
  }
}
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!hasValidOrigin(request))
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  try {
    const admin = await requireAdminApiSession();
    const { id } = await params;
    await deleteOffer(id, admin);
    await revalidateStorefront(["catalogue"]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return response(error);
  }
}
function response(error: unknown) {
  const code = error instanceof Error ? error.message : "UNKNOWN";
  return NextResponse.json(
    {
      message:
        code === "OFFER_NOT_FOUND"
          ? "Offer not found."
          : code === "UNAUTHORIZED"
            ? "Authentication required."
            : "Could not update the offer.",
    },
    {
      status:
        code === "UNAUTHORIZED" ? 401 : code === "OFFER_NOT_FOUND" ? 404 : 500,
    },
  );
}
