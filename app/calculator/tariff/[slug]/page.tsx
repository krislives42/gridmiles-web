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
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("tariffs")
    .select("slug")
    .eq("is_active", true);

  return (data ?? []).map((t) => ({ slug: t.slug }));
}

async function getTariffMeta(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("tariffs");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("tariffs")
    .select("name, supplier, unit_rate_offpeak, unit_rate_peak, standing_charge")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tariff = await getTariffMeta(slug);
  const supabase = createPublicClient();

  if (!tariff) {
    return { title: "EV Tariff Calculator | GridMiles" };
  }

  const offPeak = tariff.unit_rate_offpeak ?? tariff.unit_rate_peak;

  return {
    title: `How Much to Run an EV on ${tariff.name}? (${offPeak}p Off-Peak) | GridMiles`,
    description: `Calculate actual UK EV running costs on ${tariff.name} by ${tariff.supplier} (${offPeak}p/kWh off-peak, ${tariff.unit_rate_peak}p/kWh peak, ${tariff.standing_charge}p/day standing charge). Compare against other UK smart tariffs and petrol.`,
    alternates: {
      canonical: `https://www.gridmiles.co.uk/calculator/tariff/${slug}`,
    },
  };
}

async function TariffCalculatorContent({ slug }: { slug: string }) {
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

  const exists = (tariffs ?? []).some((t) => t.slug === slug);
  if (!exists) notFound();

  return (
    <CalculatorClient
      vehicles={vehicles}
      efficiencySummaries={efficiencySummaries}
      tariffs={tariffs ?? []}
      homeChargers={homeChargers ?? []}
      initialTariffSlug={slug}
    />
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TariffCalculatorContent slug={slug} />;
}
