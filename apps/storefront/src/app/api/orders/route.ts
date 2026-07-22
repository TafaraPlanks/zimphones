import { NextResponse, type NextRequest } from "next/server";
import {
  createOrGetPublicOrder,
  enforceOrderRateLimit,
  structuredLog,
  verifyAppCheckToken,
} from "@zimphones/firebase-admin";
import { publicOrderInputSchema } from "@zimphones/schemas";
import {
  buildWhatsAppUrl,
  normalizeZimbabwePhoneNumber,
  sanitizePlainText,
} from "@zimphones/utils";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > 20_000)
      return safeError("The submitted form is too large.", 413);

    const appCheckValid = await verifyAppCheckToken(
      request.headers.get("x-firebase-appcheck"),
    );
    if (!appCheckValid)
      return safeError(
        "Request verification failed. Refresh the page and try again.",
        401,
      );

    const input: unknown = await request.json();
    const parsed = publicOrderInputSchema.safeParse(input);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please correct the highlighted order details.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    let normalizedPhone: string;
    try {
      normalizedPhone = normalizeZimbabwePhoneNumber(
        parsed.data.whatsappNumber,
      );
    } catch (error) {
      return safeError(
        error instanceof Error
          ? error.message
          : "Enter a valid Zimbabwe mobile number.",
        400,
      );
    }

    const ipAddress =
      firstForwardedIp(request.headers.get("x-forwarded-for")) ??
      request.headers.get("x-real-ip") ??
      "unknown";
    await enforceOrderRateLimit(ipAddress);
    const result = await createOrGetPublicOrder({
      offerId: parsed.data.offerId,
      fullName: sanitizePlainText(parsed.data.fullName, 100),
      whatsappOriginal: parsed.data.whatsappNumber,
      whatsappNormalized: normalizedPhone,
      townOrArea: sanitizePlainText(parsed.data.townOrArea, 100),
      message: parsed.data.message
        ? sanitizePlainText(parsed.data.message, 500)
        : undefined,
      idempotencyToken: parsed.data.idempotencyToken,
      ipAddress,
    });
    structuredLog("info", "public_order_created", {
      orderReference: result.orderReference,
      duplicate: result.duplicate,
    });
    return NextResponse.json({
      ok: true,
      orderReference: result.orderReference,
      whatsappUrl: buildWhatsAppUrl(
        result.whatsappNumber,
        result.whatsappMessage,
      ),
      duplicate: result.duplicate,
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    structuredLog("error", "public_order_failed", { code });
    if (code === "ORDER_RATE_LIMITED")
      return safeError(
        "Too many order attempts. Please wait and try again.",
        429,
      );
    if (
      [
        "OFFER_NOT_FOUND",
        "OFFER_INACTIVE",
        "OFFER_OUT_OF_STOCK",
        "MODEL_NOT_FOUND",
        "MODEL_UNAVAILABLE",
      ].includes(code)
    ) {
      return safeError(
        "This offer is no longer available. Refresh the product page and choose an active offer.",
        409,
      );
    }
    return safeError(
      "We could not create the order. Please try again or contact ZimPhones directly.",
      500,
    );
  }
}

function firstForwardedIp(value: string | null): string | null {
  return value?.split(",")[0]?.trim() || null;
}
function safeError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}
