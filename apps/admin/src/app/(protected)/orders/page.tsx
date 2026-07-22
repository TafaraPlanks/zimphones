import Link from "next/link";
import { Download } from "lucide-react";
import { listAdminOrders } from "@zimphones/firebase-admin";
import type { Availability } from "@zimphones/types";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@zimphones/ui";
import {
  availabilityLabels,
  depositStatusLabels,
  formatCurrency,
  orderStatusLabels,
  toDate,
} from "@zimphones/utils";
import { PageHeader } from "@/components/page-header";
export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const value = (key: string) => {
    const item = raw[key];
    return Array.isArray(item) ? item[0] : item;
  };
  const options = {
    search: value("search"),
    status: value("status"),
    depositStatus: value("depositStatus"),
    availability: (["IN_STOCK", "ORDER_FROM_CHINA"].includes(
      value("availability") ?? "",
    )
      ? value("availability")
      : undefined) as Availability | undefined,
    dateFrom: parseDate(value("dateFrom")),
    dateTo: parseDate(value("dateTo")),
    limit: 500,
  };
  const orders = await listAdminOrders(options);
  const query = new URLSearchParams(
    Object.entries(raw).flatMap(([key, item]) =>
      item ? [[key, Array.isArray(item) ? item[0]! : item]] : [],
    ),
  ).toString();
  return (
    <>
      <PageHeader
        title="Orders"
        description="Search, filter, verify payments, update progress and export the current filtered result."
        action={
          <Button asChild variant="outline">
            <a href={`/api/orders/export?${query}`}>
              <Download className="size-4" /> Export CSV
            </a>
          </Button>
        }
      />
      <form className="grid gap-4 rounded-2xl border border-neutral-200 bg-white p-5 md:grid-cols-3 xl:grid-cols-6">
        <Field id="search" label="Search">
          <Input
            id="search"
            name="search"
            defaultValue={options.search}
            placeholder="Reference, name or phone"
          />
        </Field>
        <Field id="status" label="Status">
          <Select
            id="status"
            name="status"
            value={options.status}
            options={[
              "NEW",
              "CONTACTED",
              "AWAITING_DEPOSIT",
              "DEPOSIT_PAID",
              "PURCHASED_IN_CHINA",
              "IN_TRANSIT",
              "READY_FOR_COLLECTION",
              "COMPLETED",
              "CANCELLED",
            ]}
          />
        </Field>
        <Field id="depositStatus" label="Deposit">
          <Select
            id="depositStatus"
            name="depositStatus"
            value={options.depositStatus}
            options={["NOT_PAID", "PENDING_VERIFICATION", "PAID", "REFUNDED"]}
          />
        </Field>
        <Field id="availability" label="Availability">
          <Select
            id="availability"
            name="availability"
            value={options.availability}
            options={["IN_STOCK", "ORDER_FROM_CHINA"]}
          />
        </Field>
        <Field id="dateFrom" label="From">
          <Input
            id="dateFrom"
            type="date"
            name="dateFrom"
            defaultValue={value("dateFrom")}
          />
        </Field>
        <Field id="dateTo" label="To">
          <Input
            id="dateTo"
            type="date"
            name="dateTo"
            defaultValue={value("dateTo")}
          />
        </Field>
        <div className="flex gap-3 md:col-span-3 xl:col-span-6">
          <Button type="submit">Apply filters</Button>
          <Button asChild variant="ghost">
            <Link href="/orders">Clear</Link>
          </Button>
        </div>
      </form>
      <Card className="mt-6">
        <CardContent className="p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Deposit</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-semibold text-[var(--brand)]"
                    >
                      {order.orderReference}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {order.customerName}
                    <br />
                    <span className="text-xs text-neutral-500">
                      {order.customerWhatsAppNormalized}
                    </span>
                  </TableCell>
                  <TableCell>
                    {order.productSnapshot.modelName}
                    <br />
                    <span className="text-xs text-neutral-500">
                      {order.productSnapshot.storage} ·{" "}
                      {availabilityLabels[order.productSnapshot.availability]}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {orderStatusLabels[order.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.depositStatus === "PAID" ? "success" : "warning"
                      }
                    >
                      {depositStatusLabels[order.depositStatus]}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatCurrency(order.priceCents)}</TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!orders.length && (
            <p className="p-8 text-center text-sm text-neutral-600">
              No orders match the filters.
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}
function Select({
  id,
  name,
  value,
  options,
}: {
  id: string;
  name: string;
  value?: string;
  options: string[];
}) {
  return (
    <select
      id={id}
      name={name}
      defaultValue={value ?? ""}
      className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm"
    >
      <option value="">All</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option.replaceAll("_", " ")}
        </option>
      ))}
    </select>
  );
}
function parseDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
function formatDate(value: unknown) {
  const date = toDate(value);
  return date
    ? new Intl.DateTimeFormat("en-ZW", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date)
    : "—";
}
