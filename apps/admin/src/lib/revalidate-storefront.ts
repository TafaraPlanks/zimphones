import { structuredLog } from "@zimphones/firebase-admin";

export async function revalidateStorefront(
  tags: Array<"catalogue" | "settings">,
): Promise<void> {
  const url =
    process.env.STOREFRONT_URL ?? process.env.NEXT_PUBLIC_STOREFRONT_URL;
  const secret = process.env.REVALIDATION_SECRET;
  if (!url || !secret) {
    structuredLog("warn", "storefront_revalidation_skipped", {
      reason: "missing_configuration",
    });
    return;
  }
  try {
    const response = await fetch(`${url}/api/revalidate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-revalidation-secret": secret,
      },
      body: JSON.stringify({ tags }),
      cache: "no-store",
    });
    if (!response.ok)
      structuredLog("warn", "storefront_revalidation_failed", {
        status: response.status,
      });
  } catch (error) {
    structuredLog("warn", "storefront_revalidation_failed", {
      message: error instanceof Error ? error.message : "unknown",
    });
  }
}
