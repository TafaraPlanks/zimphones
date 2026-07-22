import { notFound } from "next/navigation";
import { getPhoneModelById } from "@zimphones/firebase-admin";
import { ModelForm } from "@/components/model-form";
import { PageHeader } from "@/components/page-header";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const model = await getPhoneModelById(id);
  if (!model) notFound();
  return (
    <>
      <PageHeader
        title={`Edit ${model.name}`}
        description="Changes to catalogue content do not alter historical order snapshots."
      />
      <ModelForm model={model} />
    </>
  );
}
