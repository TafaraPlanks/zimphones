import { notFound } from "next/navigation";
import { getOfferById, listAdminModels } from "@zimphones/firebase-admin";
import { OfferForm } from "@/components/offer-form";
import { PageHeader } from "@/components/page-header";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [offer, models] = await Promise.all([
    getOfferById(id),
    listAdminModels(),
  ]);
  if (!offer) notFound();
  return (
    <>
      <PageHeader
        title={`Edit ${offer.modelName} offer`}
        description="Deposit and balance are recalculated from the saved price and percentage."
      />
      <OfferForm
        models={models.filter((model) => !model.archived)}
        offer={offer}
      />
    </>
  );
}
