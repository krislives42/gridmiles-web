import type { Metadata } from "next";
import { tariffs } from "@/app/lib/tariffs";
import { getMappedVehicles } from "@/app/lib/vehicles";
import BrandPreviewShell from "./BrandPreviewShell";

export const metadata: Metadata = {
  title: "Brand Preview Sandbox",
  robots: {
    index: false,
    follow: false,
  },
};

const tariffCount = Object.keys(tariffs).filter(
  (tariff) => tariff !== "Custom"
).length;

export default async function BrandPreviewPage() {
  const vehicles = await getMappedVehicles();

  return (
    <BrandPreviewShell
      vehicles={vehicles}
      tariffCount={tariffCount}
    />
  );
}
