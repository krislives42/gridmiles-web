import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import FamilyCarsClient from "./FamilyCarsClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Best 7-Seat & Family Electric Cars in the UK | GridMiles",
  description:
    "Compare the best 7-seat and large-boot family electric cars in the UK. Explore seating capacity, boot space (litres), real-world range and pricing.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide/best-family-electric-cars",
  },
};

async function FamilyCarsContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <FamilyCarsClient vehicles={vehicles} />;
}

export default function Page() {
  return <FamilyCarsContent />;
}
