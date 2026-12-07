import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import FastestChargingClient from "./FastestChargingClient";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "Fastest Charging Electric Cars in the UK | GridMiles",
  description:
    "Compare the fastest charging electric cars in the UK by peak DC rapid charging speed (kW), battery size, efficiency and estimated miles added per 15-minute stop.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide/fastest-charging-electric-cars",
  },
};

async function FastestChargingContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  return <FastestChargingClient vehicles={vehicles} />;
}

export default function Page() {
  return <FastestChargingContent />;
}
