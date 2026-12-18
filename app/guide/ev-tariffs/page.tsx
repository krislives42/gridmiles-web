import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";

import EvTariffsClient, { TariffRow } from "./EvTariffsClient";

export const metadata: Metadata = {
  title: "Best UK EV Electricity Tariffs (2026 Comparison) | GridMiles",
  description:
    "Compare the best UK smart EV electricity tariffs side by side. See live off-peak night rates, daytime peak rates, standing charges, and estimated annual charging costs.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide/ev-tariffs",
  },
};

function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

async function EvTariffsContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("tariffs");

  const supabase = createPublicClient();
  const { data: tariffs } = await supabase
    .from("tariffs")
    .select("*")
    .eq("is_active", true)
    .order("unit_rate_offpeak", { ascending: true, nullsFirst: false });

  return <EvTariffsClient tariffs={(tariffs ?? []) as TariffRow[]} />;
}

export default function EvTariffsGuidePage() {
  return <EvTariffsContent />;
}
