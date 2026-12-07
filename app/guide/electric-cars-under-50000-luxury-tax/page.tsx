import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import Under50kClient from "./Under50kClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Best Electric Cars Under £50,000 (Avoid Luxury Car Tax) | GridMiles",
  description:
    "Compare the best UK electric cars priced at £50,000 or less to avoid the £440/year Expensive Car Supplement (luxury VED) while maximising range, boot space and charging speed.",
  alternates: {
    canonical:
      "https://www.gridmiles.co.uk/guide/electric-cars-under-50000-luxury-tax",
  },
};

async function Under50kContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <Under50kClient vehicles={vehicles} />;
}

export default function Page() {
  return <Under50kContent />;
}
