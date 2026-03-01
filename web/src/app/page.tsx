import { ConfigForm } from "@/components/config-form";
import { getDisplayConfig } from "@/lib/config-store";

export default async function HomePage() {
  const config = await getDisplayConfig();
  return <ConfigForm initialConfig={config} />;
}
