import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";

import CalculatorClient from "./CalculatorClient";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";

export const metadata: Metadata = {
  title: "How Much Does It Cost to Run an EV? UK Running Cost & Tariff Calculator | GridMiles",
  description:
    "Calculate actual UK EV running costs by car, mileage and energy tariff. Compare Intelligent Octopus Go, E.ON Next Drive, EDF GoElectric and public charging against petrol.",
  keywords: [
    "how much does it cost to run an EV UK",
    "actual EV running costs",
    "EV charging cost calculator UK",
    "cost to run an EV on my tariff",
    "EV tariff comparison calculator",
    "cost per mile EV UK",
  ],
  alternates: {
    canonical: "https://www.gridmiles.co.uk/calculator",
  },
};


function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

async function CalculatorContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "efficiency", "tariffs", "home_chargers");

  const supabase = createPublicClient();

  const [
    vehicles,
    efficiencySummaries,
    { data: tariffs },
    { data: homeChargers },
  ] = await Promise.all([
    getMappedVehicles(),
    getAllEfficiencySummaries(),
    supabase
      .from("tariffs")
      .select("*")
      .eq("is_active", true)
      .order("unit_rate_offpeak", { ascending: true, nullsFirst: false }),
    supabase
      .from("home_chargers")
      .select("*")
      .eq("is_active", true)
      .order("typical_installed_gbp", { ascending: true }),
  ]);

  return (
    <CalculatorClient
      vehicles={vehicles}
      efficiencySummaries={efficiencySummaries}
      tariffs={tariffs ?? []}
      homeChargers={homeChargers ?? []}
    />
  );
}

export default function Page() {
  return <CalculatorContent />;
}
