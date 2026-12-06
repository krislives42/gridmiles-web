import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import SiteFooter from "./components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import HomeRouteLauncher from "@/app/components/HomeRouteLauncher";
import { tariffs } from "@/app/lib/tariffs";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "GridMiles | UK EV Route Planner, Towing Estimator & Cost Tools",
  description:
    "Plan UK EV journeys, model caravan towing range, locate rapid chargers, compare electric vehicles and calculate real UK off-peak charging costs.",
  keywords: [
    "electric vehicles",
    "EV route planner UK",
    "EV caravan towing calculator",
    "EV comparison",
    "EV charging calculator",
    "EV ownership costs",
    "UK EVs",
    "GridMiles",
  ],
  openGraph: {
    title: "GridMiles | UK EV Route Planner, Towing Estimator & Cost Tools",
    description:
      "Plan UK EV journeys, model caravan towing range, locate rapid chargers, compare electric vehicles and calculate real UK off-peak charging costs.",
    url: "https://www.gridmiles.co.uk",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },
  alternates: {
    canonical: "https://www.gridmiles.co.uk",
  },
};

const tariffCount = Object.keys(tariffs).filter(
  (tariff) => tariff !== "Custom"
).length;

async function HomeContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("vehicles");

  const vehicles = await getMappedVehicles();

  const vehicleCount = vehicles.length;
  const manufacturerCount = new Set(vehicles.map((v) => v.make)).size;

  return (
    <SiteLayout>
      <div className="space-y-16">
        {/* Split Hero with Live Route & Towing Launcher */}
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-200">
              <span>🇬🇧 Built for Real UK EV Ownership • Zero Affiliate Bias</span>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl xl:text-6xl">
              Smarter EV Ownership Starts Here.
            </h1>

            <p className="max-w-2xl text-base text-slate-400 sm:text-lg">
              Plan postcode-to-postcode UK routes, model caravan towing range,
              find rapid charging hubs, and calculate true running costs across{" "}
              {vehicleCount} EVs and {tariffCount} UK electricity tariffs.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/route-estimator"
                className="rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-cyan-400"
              >
                Open Route &amp; Tow Planner →
              </Link>

              <Link
                href="/vehicle-hub"
                className="rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
              >
                Explore {vehicleCount} Vehicles
              </Link>

              <Link
                href="/calculator"
                className="rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
              >
                Tariff Calculator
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
              Everything you need to plan a long-distance tour, check plated
              towing limits, or compare your next company or family EV.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Featured Card: Route & Tow Planner */}
            <div className="flex flex-col justify-between rounded-2xl border border-cyan-500/40 bg-gradient-to-b from-cyan-950/30 to-slate-900 p-6">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-4xl">🗺️</span>
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                    Featured Tool
                  </span>
                </div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Route &amp; Tow Planner
                </h3>
                <p className="mb-6 text-sm text-slate-300">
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
                  Explore {vehicles.length} electric vehicles across{" "}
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
                <div className="mb-4 text-4xl">💷</div>
                <h3 className="mb-2 text-2xl font-bold text-white">
                  Home Tariff Calculator
                </h3>
                <p className="mb-6 text-sm text-slate-400">
                  Estimate annual charging costs using your mileage, EV
                  efficiency, and {tariffCount} real UK smart EV tariffs
                  including Intelligent Octopus Go and OVO Charge Anytime.
                </p>
              </div>
              <Link
                href="/calculator"
                className="inline-flex font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Open Calculator →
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
                href="/guides"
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
                {tariffCount}
              </div>
              <div className="mt-2 text-sm text-slate-400">Smart EV Tariffs</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
              <div className="text-lg font-semibold text-cyan-400">
                No Affiliate Bias
              </div>
              <div className="mt-2 text-sm text-slate-400">
                Independent Analysis
              </div>
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <div className="mb-8 text-center">
            <h2 className="mb-3 text-3xl font-bold">Why Trust GridMiles?</h2>
            <p className="mx-auto max-w-3xl text-slate-400">
              Most EV websites make money when you click affiliate links.
              GridMiles is built to help UK drivers make better decisions—not
              to push specific vehicles, finance deals, or energy suppliers.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                No Affiliate Bias
              </h3>
              <p className="text-sm text-slate-400">
                Recommendations are driven by real charging costs, efficiency,
                and practicality—never referral commissions.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Built for UK Roads &amp; Tariffs
              </h3>
              <p className="text-sm text-slate-400">
                Designed around UK off-peak smart tariffs, public rapid hub
                pricing, company car considerations, and plated towing limits.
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
            Ready to Plan Your Next Electric Trip?
          </h2>
          <p className="mx-auto mb-6 max-w-xl text-slate-300">
            Map your route, compare public rapid hubs, and see the true cost of
            driving solo or towing across the UK.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/route-estimator"
              className="rounded-xl bg-cyan-500 px-8 py-3.5 font-bold text-black transition hover:bg-cyan-400"
            >
              Launch Route &amp; Tow Planner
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
