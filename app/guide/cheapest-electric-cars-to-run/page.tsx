import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import CheapToRunClient from "./CheapToRunClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Cheapest Electric Cars to Run in the UK | GridMiles",
  description:
    "Compare the cheapest electric cars to run in the UK. Explore efficiency, battery size, range and charging data to find the most economical EV.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide/cheapest-electric-cars-to-run",
  },
};

async function CheapToRunContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <CheapToRunClient vehicles={vehicles} />;
}

export default function Page() {
  return <CheapToRunContent />;
}
