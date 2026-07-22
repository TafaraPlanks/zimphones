import { NextResponse, type NextRequest } from "next/server";
import { createPhoneModel } from "@zimphones/firebase-admin";
import { phoneModelInputSchema } from "@zimphones/schemas";
import { requireAdminApiSession } from "@/lib/session";
import { hasValidOrigin } from "@/lib/security";
import { revalidateStorefront } from "@/lib/revalidate-storefront";
export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request))
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  try {
    const admin = await requireAdminApiSession();
    const body = (await request.json()) as { data?: unknown };
    const parsed = phoneModelInputSchema.safeParse(body.data);
    if (!parsed.success)
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid model." },
        { status: 400 },
      );
    const id = await createPhoneModel(parsed.data, admin);
    await revalidateStorefront(["catalogue"]);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return errorResponse(error);
  }
}
function errorResponse(error: unknown) {
  const code = error instanceof Error ? error.message : "UNKNOWN";
  return NextResponse.json(
    {
      message:
        code === "MODEL_SLUG_EXISTS"
          ? "That model slug is already in use."
          : code === "UNAUTHORIZED"
            ? "Authentication required."
            : "Could not create the model.",
    },
    {
      status:
        code === "UNAUTHORIZED"
          ? 401
          : code === "MODEL_SLUG_EXISTS"
            ? 409
            : 500,
    },
  );
}
