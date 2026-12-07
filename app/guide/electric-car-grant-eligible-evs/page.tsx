import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import ElectricCarGrantClient from "./ElectricCarGrantClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title:
    "UK Electric Car Grant Eligible EVs (£3,750 & £1,500 Off) | GridMiles",
  description:
    "Compare every electric car eligible for the UK Government Electric Car Grant (ECG). Filter Band 1 (£3,750 off) and Band 2 (£1,500 off) models under the £37,000 price cap.",
  alternates: {
    canonical:
      "https://www.gridmiles.co.uk/guide/electric-car-grant-eligible-evs",
  },
};

async function ElectricCarGrantContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <ElectricCarGrantClient vehicles={vehicles} />;
}

export default function Page() {
  return <ElectricCarGrantContent />;
}
