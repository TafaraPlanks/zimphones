import { NextResponse, type NextRequest } from "next/server";
import {
  archiveOrDeletePhoneModel,
  getAdminBucket,
  updatePhoneModel,
} from "@zimphones/firebase-admin";
import { phoneModelInputSchema } from "@zimphones/schemas";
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
    const body = (await request.json()) as {
      data?: unknown;
      imagesToDelete?: string[];
    };
    const parsed = phoneModelInputSchema.safeParse(body.data);
    if (!parsed.success)
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid model." },
        { status: 400 },
      );
    await updatePhoneModel(id, parsed.data, admin);
    const paths = [...new Set(body.imagesToDelete ?? [])]
      .filter((path) => path.startsWith("catalogue/"))
      .slice(0, 20);
    await Promise.all(
      paths.map((path) =>
        getAdminBucket().file(path).delete({ ignoreNotFound: true }),
      ),
    );
    await revalidateStorefront(["catalogue"]);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return errorResponse(error);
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
    const result = await archiveOrDeletePhoneModel(id, admin);
    await revalidateStorefront(["catalogue"]);
    return NextResponse.json({ ok: true, result });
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
          : code === "MODEL_NOT_FOUND"
            ? "Model not found."
            : code === "UNAUTHORIZED"
              ? "Authentication required."
              : "Could not update the model.",
    },
    {
      status:
        code === "UNAUTHORIZED"
          ? 401
          : code === "MODEL_NOT_FOUND"
            ? 404
            : code === "MODEL_SLUG_EXISTS"
              ? 409
              : 500,
    },
  );
}
