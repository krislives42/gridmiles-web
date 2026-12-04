import type { Metadata } from "next";

import VehicleHubClient from "./VehicleHubClient";

import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Electric Vehicle Database & Research Hub | GridMiles",
  description:
    "Browse electric vehicles from leading manufacturers. Compare range, battery size, efficiency, charging speeds, towing capacity and ownership costs using independent UK-focused data.",
};

import { cacheLife, cacheTag } from "next/cache";
// ...
async function VehicleHubContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <VehicleHubClient vehicles={vehicles} />;
}


export default function Page() {
  return <VehicleHubContent />;
}