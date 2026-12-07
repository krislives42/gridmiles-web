import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import CityCarsClient from "./CityCarsClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Best Small & City Electric Cars in the UK | GridMiles",
  description:
    "Compare the best small and compact electric cars in the UK for city driving, tight parking and low running costs. Ranked by efficiency, footprint, range and price.",
  alternates: {
    canonical:
      "https://www.gridmiles.co.uk/guide/best-small-city-electric-cars",
  },
};

async function CityCarsContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <CityCarsClient vehicles={vehicles} />;
}

export default function Page() {
  return <CityCarsContent />;
}
