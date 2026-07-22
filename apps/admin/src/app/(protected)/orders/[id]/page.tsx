import { notFound } from "next/navigation";
import { getOrderById } from "@zimphones/firebase-admin";
import { Badge, Card, CardContent } from "@zimphones/ui";
import {
  availabilityLabels,
  balanceStatusLabels,
  conditionLabels,
  depositStatusLabels,
  formatCurrency,
  orderStatusLabels,
  toDate,
} from "@zimphones/utils";
import { OrderActions } from "@/components/order-actions";
import { PageHeader } from "@/components/page-header";
const timeline = [
  "NEW",
  "CONTACTED",
  "AWAITING_DEPOSIT",
  "DEPOSIT_PAID",
  "PURCHASED_IN_CHINA",
  "IN_TRANSIT",
  "READY_FOR_COLLECTION",
  "COMPLETED",
] as const;
export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) notFound();
  const activeIndex = timeline.indexOf(
    order.status as (typeof timeline)[number],
  );
  return (
    <>
      <PageHeader
        title={order.orderReference}
        description={`Created ${formatDate(order.createdAt)} · Source: ${order.source}`}
      />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold">Customer</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Info label="Name" value={order.customerName} />
                <Info
                  label="WhatsApp"
                  value={order.customerWhatsAppNormalized}
                />
                <Info label="Town / area" value={order.townOrArea} />
                <Info
                  label="Customer note"
                  value={order.optionalNotes || "—"}
                />
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold">
                Historical product snapshot
              </h2>
              <p className="mt-2 text-sm text-neutral-600">
                This snapshot and the recorded price are intentionally
                independent of later catalogue edits.
              </p>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <Info label="Phone" value={order.productSnapshot.modelName} />
                <Info label="Storage" value={order.productSnapshot.storage} />
                <Info label="Colour" value={order.productSnapshot.color} />
                <Info
                  label="Condition"
                  value={conditionLabels[order.productSnapshot.condition]}
                />
                <Info
                  label="Availability"
                  value={availabilityLabels[order.productSnapshot.availability]}
                />
                <Info
                  label="Warranty"
                  value={`${order.productSnapshot.warrantyDays} days`}
                />
                <Info
                  label="Total price"
                  value={formatCurrency(order.priceCents)}
                />
                <Info
                  label={`${order.depositPercentage}% deposit`}
                  value={formatCurrency(order.depositAmountCents)}
                />
                <Info
                  label="Balance"
                  value={formatCurrency(order.balanceAmountCents)}
                />
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold">Status timeline</h2>
              {order.status === "CANCELLED" ? (
                <Badge variant="destructive" className="mt-4">
                  Cancelled
                </Badge>
              ) : (
                <ol className="mt-5 grid gap-3">
                  {timeline.map((status, index) => (
                    <li
                      key={status}
                      className={`flex items-center gap-3 rounded-xl border p-3 ${index <= activeIndex ? "border-emerald-200 bg-emerald-50" : "border-neutral-200"}`}
                    >
                      <span
                        className={`size-3 rounded-full ${index <= activeIndex ? "bg-emerald-600" : "bg-neutral-300"}`}
                      />
                      <span className="text-sm font-medium">
                        {orderStatusLabels[status]}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold">Payment records</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-sm text-neutral-500">Deposit</p>
                  <Badge
                    variant={
                      order.depositStatus === "PAID" ? "success" : "warning"
                    }
                    className="mt-2"
                  >
                    {depositStatusLabels[order.depositStatus]}
                  </Badge>
                  <p className="mt-2 text-sm">
                    Reference: {order.depositTransactionReference || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-neutral-500">Balance</p>
                  <Badge
                    variant={
                      order.balanceStatus === "PAID" ? "success" : "secondary"
                    }
                    className="mt-2"
                  >
                    {balanceStatusLabels[order.balanceStatus]}
                  </Badge>
                  <p className="mt-2 text-sm">
                    Reference: {order.balanceTransactionReference || "—"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold">WhatsApp message</h2>
              <pre className="mt-4 rounded-xl bg-neutral-50 p-4 text-xs leading-6 whitespace-pre-wrap">
                {order.whatsappMessageText}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="mt-6">
        <OrderActions order={order} />
      </div>
    </>
  );
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-neutral-500">{label}</dt>
      <dd className="mt-1 font-semibold text-neutral-950">{value}</dd>
    </div>
  );
}
function formatDate(value: unknown) {
  const date = toDate(value);
  return date
    ? new Intl.DateTimeFormat("en-ZW", {
        dateStyle: "full",
        timeStyle: "short",
      }).format(date)
    : "—";
}
