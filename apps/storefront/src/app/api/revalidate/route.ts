import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-revalidation-secret");
  if (
    !process.env.REVALIDATION_SECRET ||
    secret !== process.env.REVALIDATION_SECRET
  ) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { tags?: string[] };
  const tags = body.tags?.filter((tag) =>
    ["catalogue", "settings"].includes(tag),
  ) ?? ["catalogue"];
  tags.forEach((tag) => revalidateTag(tag, "max"));
  return NextResponse.json({ ok: true, tags });
}
