import Link from "next/link";
import { Plus } from "lucide-react";
import { listAdminOffers } from "@zimphones/firebase-admin";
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
import {
  availabilityLabels,
  conditionLabels,
  formatCurrency,
} from "@zimphones/utils";
import { PageHeader } from "@/components/page-header";
export default async function OffersPage() {
  const offers = await listAdminOffers();
  return (
    <>
      <PageHeader
        title="Offers"
        description="Sellable configurations linked to shared phone-model content."
        action={
          <Button asChild>
            <Link href="/offers/new">
              <Plus className="size-4" /> Create offer
            </Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Phone</TableHead>
                <TableHead>Configuration</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Deposit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offers.map((offer) => (
                <TableRow key={offer.id}>
                  <TableCell className="font-semibold text-neutral-950">
                    {offer.modelName}
                  </TableCell>
                  <TableCell>
                    {offer.storage} · {offer.color}
                    <br />
                    <span className="text-xs text-neutral-500">
                      {conditionLabels[offer.condition]}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        offer.availability === "IN_STOCK"
                          ? "success"
                          : "warning"
                      }
                    >
                      {availabilityLabels[offer.availability]}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatCurrency(offer.priceCents)}</TableCell>
                  <TableCell>
                    {formatCurrency(offer.depositAmountCents)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={offer.active ? "success" : "secondary"}>
                      {offer.active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/offers/${offer.id}/edit`}>Edit</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!offers.length && (
            <p className="p-8 text-center text-sm text-neutral-600">
              No offers yet.
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
