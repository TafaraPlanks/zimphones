import { listAdminModels } from "@zimphones/firebase-admin";
import { OfferForm } from "@/components/offer-form";
import { PageHeader } from "@/components/page-header";
export default async function Page() {
  const models = (await listAdminModels()).filter((model) => !model.archived);
  return (
    <>
      <PageHeader
        title="Create offer"
        description="Add a sellable configuration to an existing phone model."
      />
      {models.length ? (
        <OfferForm models={models} />
      ) : (
        <p className="rounded-xl bg-amber-50 p-5 text-amber-900">
          Create a phone model before adding an offer.
        </p>
      )}
    </>
  );
}
