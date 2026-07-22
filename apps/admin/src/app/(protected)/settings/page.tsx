import { getBusinessSettings } from "@zimphones/firebase-admin";
import { PageHeader } from "@/components/page-header";
import { SettingsForm } from "@/components/settings-form";
export default async function Page() {
  const settings = await getBusinessSettings();
  return (
    <>
      <PageHeader
        title="Business settings"
        description="Defaults apply to future catalogue work and orders. Changing the deposit percentage never rewrites existing orders."
      />
      <SettingsForm settings={settings} />
    </>
  );
}
