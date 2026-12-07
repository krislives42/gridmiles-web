import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import BestTowingClient from "./BestTowingClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Best Electric Cars for Towing in the UK | GridMiles",
  description:
    "Compare the best electric cars for towing caravans, trailers and horseboxes. Ranked by towing capacity, real-world range and efficiency.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide/best-electric-cars-for-towing",
  },
};

async function BestTowingContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <BestTowingClient vehicles={vehicles} />;
}

export default function Page() {
  return <BestTowingContent />;
}
