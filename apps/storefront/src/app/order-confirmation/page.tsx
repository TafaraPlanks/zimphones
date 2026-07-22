import type { Metadata } from "next";
import { OrderConfirmationClient } from "@/components/order-confirmation-client";
export const metadata: Metadata = {
  title: "Order created",
  robots: { index: false, follow: false },
};
export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  return <OrderConfirmationClient reference={ref} />;
}
