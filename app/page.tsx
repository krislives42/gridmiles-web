import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";

import SiteFooter from "./components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import HomeRouteLauncher from "@/app/components/HomeRouteLauncher";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "GridMiles | UK EV Cost of Ownership, Tariff & Towing Tools",
  description:
    "Calculate true UK EV running costs across live smart tariffs, home charger installs and the £500 OZEV grant. Plan routes, model caravan towing range and compare EVs.",
  keywords: [
    "EV cost of ownership UK",
    "EV charging calculator",
    "UK EV tariffs",
    "electric vehicles",
    "EV route planner UK",
    "EV caravan towing calculator",
    "EV comparison",
    "UK EVs",
    "GridMiles",
  ],
  openGraph: {
    title: "GridMiles | UK EV Cost of Ownership, Tariff & Towing Tools",
    description:
      "Calculate true UK EV running costs across live smart tariffs, home charger installs and the £500 OZEV grant. Plan routes, model caravan towing range and compare EVs.",
    url: "https://www.gridmiles.co.uk",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },
  alternates: {
    canonical: "https://www.gridmiles.co.uk",
  },
};

function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

async function HomeContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles", "tariffs", "home_chargers");

  const supabase = createPublicClient();

  const [vehicles, { count: tariffCount }, { count: chargerCount }] =
    await Promise.all([
      getMappedVehicles(),
      supabase
        .from("tariffs")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("home_chargers")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true),
    ]);

  const vehicleCount = vehicles.length;
  const manufacturerCount = new Set(vehicles.map((v) => v.make)).size;
  const activeTariffs = tariffCount ?? 0;
  const activeChargers = chargerCount ?? 0;

  return (
    <SiteLayout>
      <div className="space-y-16">
        {/* Split Hero with Live Route & Towing Launcher */}
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-200">
              <span>🇬🇧 Built for Real UK EV Ownership • Purely Cost-Driven</span>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl xl:text-6xl">
              Know What an EV <span className="text-cyan-400">Actually</span>{" "}
              Costs to Run.
            </h1>

            <p className="max-w-2xl text-base text-slate-400 sm:text-lg">
              Compare true UK running costs across {vehicleCount} EVs,{" "}
              {activeTariffs} smart tariffs, and home charger install pricing
              (including the £500 OZEV grant). Plan routes, model caravan towing
              range, and skip the marketing fluff.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/calculator"
                className="rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-cyan-400"
              >
                Calculate True EV Cost →
              </Link>

              <Link
                href="/route-estimator"
                className="rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
              >
                Route &amp; Tow Planner
              </Link>

              <Link
                href="/vehicle-hub"
                className="rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
              >
                Explore {vehicleCount} Vehicles
              </Link>
            </div>
          </div>

          <HomeRouteLauncher vehicles={vehicles} />
        </div>

        {/* Core Tools Grid */}
        <div>
          <div className="mb-8 text-center">
            <h2 className="mb-3 text-3xl font-bold">
              Independent UK EV Ownership Tools
            </h2>
            <p className="mx-auto max-w-2xl text-slate-400">
              Everything you need to model real running costs, check plated
              towing limits, or plan a long-distance UK tour.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Featured Card: Cost of Ownership Calculator */}
            <div className="flex flex-col justify-between rounded-2xl border border-cyan-500/40 bg-gradient-to-b from-cyan-950/30 to-slate-900 p-6">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-4xl">💷</span>
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                    Most Popular
                  </span>
                </div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Cost of Ownership Calculator
                </h3>
                <p className="mb-6 text-sm text-slate-300">
                  Combine {activeTariffs} live UK EV tariffs, home vs. public
                  charging splits (with automatic Tesla member rates), and
                  amortised 7kW charger installs with the £500 OZEV grant.
                </p>
              </div>
              <Link
                href="/calculator"
                className="inline-flex font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Calculate Your Costs →
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div>
                <div className="mb-4 text-4xl">🗺️</div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Route &amp; Tow Planner
                </h3>
                <p className="mb-6 text-sm text-slate-400">
                  Map UK journeys with solo, roof-box, trailer, or caravan
                  weights, inspect rapid hubs with towing bay notes, and export
                  to Google Maps, Apple Maps, or Waze.
                </p>
              </div>
              <Link
                href="/route-estimator"
                className="inline-flex font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Plan a Journey →
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div>
                <div className="mb-4 text-4xl">🚗</div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Vehicle Hub
                </h3>
                <p className="mb-6 text-sm text-slate-400">
                  Explore {vehicleCount} electric vehicles across{" "}
                  {manufacturerCount} manufacturers with real-world range, DC
                  charging curves, plated towing limits, and community logs.
                </p>
              </div>
              <Link
                href="/vehicle-hub"
                className="inline-flex font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Browse Vehicles →
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div>
                <div className="mb-4 text-4xl">⚖️</div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Compare EVs
                </h3>
                <p className="mb-6 text-sm text-slate-400">
                  Compare range, efficiency, charging speeds, towing capability,
                  and ownership costs side-by-side.
                </p>
              </div>
              <Link
                href="/compare"
                className="inline-flex font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Compare Vehicles →
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div>
                <div className="mb-4 text-4xl">🎯</div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Find My EV
                </h3>
                <p className="mb-6 text-sm text-slate-400">
                  Answer a few practical questions about your budget, family
                  needs, and towing requirements to find your best EV match.
                </p>
              </div>
              <Link
                href="/recommend"
                className="inline-flex font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Get Recommendations →
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div>
                <div className="mb-4 text-4xl">🏕️</div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  UK EV Towing Guide
                </h3>
                <p className="mb-6 text-sm text-slate-400">
                  Compare braked towing limits, noseweights, V2L capability, and
                  real caravanning range across top UK electric tow cars.
                </p>
              </div>
              <Link
                href="/guide"
                className="inline-flex font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Read Towing Guides →
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <section>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
              <div className="text-4xl font-bold text-cyan-400">
                {vehicleCount}
              </div>
              <div className="mt-2 text-sm text-slate-400">UK EV Models</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
              <div className="text-4xl font-bold text-cyan-400">
                {manufacturerCount}
              </div>
              <div className="mt-2 text-sm text-slate-400">Manufacturers</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
              <div className="text-4xl font-bold text-cyan-400">
                {activeTariffs}
              </div>
              <div className="mt-2 text-sm text-slate-400">UK EV Tariffs</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
              <div className="text-4xl font-bold text-cyan-400">
                {activeChargers}
              </div>
              <div className="mt-2 text-sm text-slate-400">Home Chargers</div>
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <div className="mb-8 text-center">
            <h2 className="mb-3 text-3xl font-bold">Why Trust GridMiles?</h2>
            <p className="mx-auto max-w-3xl text-slate-400">
              Every EV comparison and tariff ranking on GridMiles is calculated
              purely on cost and real-world UK specs—never boosted for
              commissions.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Rankings Never For Sale
              </h3>
              <p className="text-sm text-slate-400">
                Some outbound links may earn a referral commission at no extra
                cost to you, keeping the tools free without ever influencing how
                tariffs or chargers are ranked.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Built for UK Roads &amp; Tariffs
              </h3>
              <p className="text-sm text-slate-400">
                Designed around UK off-peak smart tariffs, the £500 OZEV
                Chargepoint Grant, public rapid hub pricing, company car BiK,
                and plated towing limits.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Community-Verified Range
              </h3>
              <p className="text-sm text-slate-400">
                Real-world efficiency logs submitted by UK EV drivers feed
                directly back into solo and towing range estimates.
              </p>
            </div>
          </div>
        </div>

        {/* Final CTA + Subtle Feedback Link */}
        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-8 text-center">
          <h2 className="mb-3 text-3xl font-bold">
            Ready to See What Your Next EV Really Costs?
          </h2>
          <p className="mx-auto mb-6 max-w-xl text-slate-300">
            Run the numbers across live UK smart tariffs, home charger installs,
            and your actual weekly mileage in under a minute.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/calculator"
              className="rounded-xl bg-cyan-500 px-8 py-3.5 font-bold text-black transition hover:bg-cyan-400"
            >
              Open Cost Calculator
            </Link>
            <Link
              href="/feedback"
              className="rounded-xl border border-slate-700 bg-slate-950/70 px-6 py-3.5 text-sm font-medium text-slate-300 transition hover:border-cyan-500 hover:text-white"
            >
              Suggest a Vehicle or Feature →
            </Link>
          </div>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default function Home() {
  return <HomeContent />;
}
