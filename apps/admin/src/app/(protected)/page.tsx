import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Package,
  PackageCheck,
  Plane,
  Smartphone,
} from "lucide-react";
import { getDashboardSummary } from "@zimphones/firebase-admin";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@zimphones/ui";
import { formatCurrency, orderStatusLabels, toDate } from "@zimphones/utils";
import { PageHeader } from "@/components/page-header";
export default async function DashboardPage() {
  const summary = await getDashboardSummary();
  const cards = [
    ["New orders", summary.newOrders, ClipboardList],
    ["Awaiting deposit", summary.awaitingDeposit, AlertTriangle],
    ["Paid deposits", summary.paidDeposit, CheckCircle2],
    ["In transit", summary.inTransit, Plane],
    ["Ready for collection", summary.readyForCollection, PackageCheck],
    ["Completed", summary.completed, CheckCircle2],
    ["Active models", summary.activeModels, Smartphone],
    ["Active offers", summary.activeOffers, Package],
    ["In-stock units", summary.inStockInventory, PackageCheck],
  ] as const;
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A current operational view of orders, catalogue activity and low-stock offers."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value, Icon]) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-neutral-500">{label}</p>
                <p className="mt-2 text-3xl font-bold">{value}</p>
              </div>
              <span className="grid size-11 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--brand)_12%,white)] text-[var(--brand)]">
                <Icon className="size-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent orders</h2>
              <Button asChild variant="link">
                <Link href="/orders">View all</Link>
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <Link
                        className="font-semibold text-[var(--brand)]"
                        href={`/orders/${order.id}`}
                      >
                        {order.orderReference}
                      </Link>
                    </TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {orderStatusLabels[order.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatCurrency(order.priceCents)}</TableCell>
                    <TableCell>{formatDate(order.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <h2 className="text-lg font-semibold">Low stock</h2>
            <div className="mt-4 space-y-3">
              {summary.lowStockOffers.length ? (
                summary.lowStockOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-amber-200 bg-amber-50 p-3"
                  >
                    <p className="font-semibold">
                      {offer.modelName} · {offer.storage}
                    </p>
                    <p className="mt-1 text-sm text-amber-900">
                      {offer.color} — {offer.stockQuantity ?? 0} remaining
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-neutral-600">
                  No active in-stock offers at or below two units.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
function formatDate(value: unknown) {
  const date = toDate(value);
  return date
    ? new Intl.DateTimeFormat("en-ZW", { dateStyle: "medium" }).format(date)
    : "—";
}
