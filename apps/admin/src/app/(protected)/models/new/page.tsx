import { ModelForm } from "@/components/model-form";
import { PageHeader } from "@/components/page-header";
export default function Page() {
  return (
    <>
      <PageHeader
        title="Create phone model"
        description="Create shared catalogue content first, then add sellable offers."
      />
      <ModelForm />
    </>
  );
}
