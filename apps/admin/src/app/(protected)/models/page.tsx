import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listAdminModels } from "@zimphones/firebase-admin";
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
import { brandLabels, formatCurrency } from "@zimphones/utils";
import { PageHeader } from "@/components/page-header";
export default async function ModelsPage() {
  const models = await listAdminModels();
  return (
    <>
      <PageHeader
        title="Phone models"
        description="Shared model content, specifications, colours, SEO and up to three catalogue images."
        action={
          <Button asChild>
            <Link href="/models/new">
              <Plus className="size-4" /> Create model
            </Link>
          </Button>
        }
      />
      <Card>
        <CardContent className="p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Model</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Price range</TableHead>
                <TableHead>Offers</TableHead>
                <TableHead>Visibility</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {models.map((model) => (
                <TableRow key={model.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-14 overflow-hidden rounded-xl bg-neutral-100">
                        <Image
                          src={
                            model.thumbnailUrl || "/placeholders/phone-1.svg"
                          }
                          alt=""
                          fill
                          sizes="56px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-neutral-950">
                          {model.name}
                        </p>
                        <p className="text-xs text-neutral-500">
                          /{model.slug}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{brandLabels[model.brand]}</TableCell>
                  <TableCell>
                    {model.minPriceCents
                      ? `${formatCurrency(model.minPriceCents)} – ${formatCurrency(model.maxPriceCents)}`
                      : "No active offers"}
                  </TableCell>
                  <TableCell>
                    {model.activeStorageOptions.length} storage option
                    {model.activeStorageOptions.length === 1 ? "" : "s"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Badge
                        variant={model.published ? "success" : "secondary"}
                      >
                        {model.published ? "Published" : "Draft"}
                      </Badge>
                      {model.archived && (
                        <Badge variant="destructive">Archived</Badge>
                      )}
                      {model.featured && <Badge>Featured</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/models/${model.id}/edit`}>Edit</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!models.length && (
            <p className="p-8 text-center text-sm text-neutral-600">
              No phone models yet. Create one, then add offers.
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
