import { cacheLife, cacheTag } from "next/cache";

import BusinessDemoClient from "@/app/business/demo/BusinessDemoClient";
import { mapVehiclesForBusinessDemo } from "@/app/lib/business/towVehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";
import { getMappedVehicles } from "@/app/lib/vehicles";

async function DemoContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency");

  const [vehicles, summaries] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
  ]);

  const towVehicles = mapVehiclesForBusinessDemo(vehicles, summaries);

  return <BusinessDemoClient vehicles={towVehicles} />;
}

export default function BusinessDemoPage() {
  return <DemoContent />;
}
