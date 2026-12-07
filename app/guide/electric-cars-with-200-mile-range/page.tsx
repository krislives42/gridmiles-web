import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import RangeClient from "./200RangeClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Electric Cars With Over 200 Miles Range | GridMiles",
  description:
    "Compare electric cars with 200+ miles of real-world range. Explore battery sizes, efficiency, charging speeds and ownership costs.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide/electric-cars-with-200-mile-range",
  },
};

async function RangeContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <RangeClient vehicles={vehicles} />;
}

export default function Page() {
  return <RangeContent />;
}
