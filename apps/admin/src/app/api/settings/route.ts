import { NextResponse, type NextRequest } from "next/server";
import { updateBusinessSettings } from "@zimphones/firebase-admin";
import { businessSettingsSchema } from "@zimphones/schemas";
import { requireAdminApiSession } from "@/lib/session";
import { hasValidOrigin } from "@/lib/security";
import { revalidateStorefront } from "@/lib/revalidate-storefront";
export async function PATCH(request: NextRequest) {
  if (!hasValidOrigin(request))
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  try {
    const admin = await requireAdminApiSession();
    const body = (await request.json()) as { data?: unknown };
    const parsed = businessSettingsSchema.safeParse(body.data);
    if (!parsed.success)
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid settings." },
        { status: 400 },
      );
    await updateBusinessSettings(parsed.data, admin);
    await revalidateStorefront(["settings", "catalogue"]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    return NextResponse.json(
      {
        message:
          code === "UNAUTHORIZED"
            ? "Authentication required."
            : "Could not save settings.",
      },
      { status: code === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}
