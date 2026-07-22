import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { getAdminBucket } from "@zimphones/firebase-admin";
import { sanitizePlainText } from "@zimphones/utils";
import { requireAdminApiSession } from "@/lib/session";
import { hasValidOrigin } from "@/lib/security";
export const runtime = "nodejs";
const MAX_INPUT_BYTES = 10 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request))
    return NextResponse.json({ message: "Invalid origin." }, { status: 403 });
  try {
    await requireAdminApiSession();
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File))
      return NextResponse.json(
        { message: "Choose an image file." },
        { status: 400 },
      );
    if (!TYPES.has(file.type))
      return NextResponse.json(
        { message: "Only JPEG, PNG and WebP images are accepted." },
        { status: 415 },
      );
    if (file.size <= 0 || file.size > MAX_INPUT_BYTES)
      return NextResponse.json(
        { message: "The image must be no larger than 10 MB." },
        { status: 413 },
      );
    const modelId =
      sanitizePlainText(String(form.get("modelId") ?? "draft"), 80).replace(
        /[^a-zA-Z0-9_-]/g,
        "",
      ) || "draft";
    const alt = sanitizePlainText(
      String(form.get("alt") ?? "Phone catalogue image"),
      160,
    );
    const input = Buffer.from(await file.arrayBuffer());
    const base = sharp(input, {
      failOn: "warning",
      limitInputPixels: 40_000_000,
    }).rotate();
    const fullBuffer = await base
      .clone()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 78, alphaQuality: 82 })
      .toBuffer();
    const thumbBuffer = await base
      .clone()
      .resize({
        width: 600,
        height: 600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 78, alphaQuality: 82 })
      .toBuffer();
    const fullMeta = await sharp(fullBuffer).metadata();
    const thumbMeta = await sharp(thumbBuffer).metadata();
    if (
      !fullMeta.width ||
      !fullMeta.height ||
      !thumbMeta.width ||
      !thumbMeta.height
    )
      throw new Error("IMAGE_METADATA_FAILED");
    const id = randomUUID();
    const fullPath = `catalogue/${modelId}/${id}-1600.webp`;
    const thumbPath = `catalogue/${modelId}/${id}-600.webp`;
    const fullToken = randomUUID();
    const thumbToken = randomUUID();
    const bucket = getAdminBucket();
    await Promise.all([
      bucket.file(fullPath).save(fullBuffer, {
        resumable: false,
        contentType: "image/webp",
        metadata: {
          cacheControl: "public,max-age=31536000,immutable",
          metadata: { firebaseStorageDownloadTokens: fullToken },
        },
      }),
      bucket.file(thumbPath).save(thumbBuffer, {
        resumable: false,
        contentType: "image/webp",
        metadata: {
          cacheControl: "public,max-age=31536000,immutable",
          metadata: { firebaseStorageDownloadTokens: thumbToken },
        },
      }),
    ]);
    const url = downloadUrl(bucket.name, fullPath, fullToken);
    const thumbnailUrl = downloadUrl(bucket.name, thumbPath, thumbToken);
    return NextResponse.json({
      ok: true,
      image: {
        url,
        storagePath: fullPath,
        thumbnailUrl,
        thumbnailStoragePath: thumbPath,
        width: fullMeta.width,
        height: fullMeta.height,
        sizeBytes: fullBuffer.byteLength,
        alt,
        sortOrder: 0,
      },
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    return NextResponse.json(
      {
        message:
          code === "UNAUTHORIZED"
            ? "Authentication required."
            : "The image could not be processed securely.",
      },
      { status: code === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}
function downloadUrl(bucket: string, path: string, token: string) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
}
