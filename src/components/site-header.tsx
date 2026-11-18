import { HeaderClient } from "@/features/navigation/components/HeaderClient";
import { AdmissionsTicker } from "@/components/admissions-ticker";

export function SiteHeader() {
  return (
    <>
      <AdmissionsTicker />
      <HeaderClient />
    </>
  );
}
