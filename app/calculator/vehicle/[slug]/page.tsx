import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";

import CalculatorClient from "../../CalculatorClient";
import { getMappedVehicles } from "@/app/lib/vehicles";
import { getAllEfficiencySummaries } from "@/app/lib/efficiency";

function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function generateStaticParams() {
  const vehicles = await getMappedVehicles();
  return vehicles.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicles = await getMappedVehicles();
  const vehicle = vehicles.find((v) => v.slug === slug);

  if (!vehicle) {
    return { title: "EV Running Cost Calculator | GridMiles" };
  }

  const fullName = `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.trim();
  const efficiency = vehicle.efficiency ?? 4;
  const estAnnualAt7p = Math.round((9000 / efficiency) * 0.07);

  return {
    title: `How Much Does It Cost to Run a ${fullName}? (UK) | GridMiles`,
    description: `See real UK running costs for the ${fullName} (~£${estAnnualAt7p}/yr at 9,000 miles on a 7p/kWh EV tariff). Compare live UK tariffs, public charging and home charger install costs.`,
    alternates: {
      canonical: `https://www.gridmiles.co.uk/calculator/vehicle/${slug}`,
    },
  };
}

async function VehicleCalculatorContent({ slug }: { slug: string }) {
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

  const exists = vehicles.some((v) => v.slug === slug);
  if (!exists) notFound();

  return (
    <CalculatorClient
      vehicles={vehicles}
      efficiencySummaries={efficiencySummaries}
      tariffs={tariffs ?? []}
      homeChargers={homeChargers ?? []}
      initialVehicleSlug={slug}
    />
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <VehicleCalculatorContent slug={slug} />;
}
