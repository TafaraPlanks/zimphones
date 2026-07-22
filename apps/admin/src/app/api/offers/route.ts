import { NextResponse, type NextRequest } from "next/server";
import { createOffer } from "@zimphones/firebase-admin";
import { offerInputSchema } from "@zimphones/schemas";
import { requireAdminApiSession } from "@/lib/session";
import { hasValidOrigin } from "@/lib/security";
import { revalidateStorefront } from "@/lib/revalidate-storefront";
export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request))
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  try {
    const admin = await requireAdminApiSession();
    const body = (await request.json()) as { data?: unknown };
    const parsed = offerInputSchema.safeParse(body.data);
    if (!parsed.success)
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid offer." },
        { status: 400 },
      );
    const id = await createOffer(parsed.data, admin);
    await revalidateStorefront(["catalogue"]);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return response(error, "create");
  }
}
function response(error: unknown, verb: string) {
  const code = error instanceof Error ? error.message : "UNKNOWN";
  return NextResponse.json(
    {
      message:
        code === "MODEL_NOT_FOUND"
          ? "Choose a valid phone model."
          : code === "UNAUTHORIZED"
            ? "Authentication required."
            : `Could not ${verb} the offer.`,
    },
    {
      status:
        code === "UNAUTHORIZED" ? 401 : code === "MODEL_NOT_FOUND" ? 404 : 500,
    },
  );
}
