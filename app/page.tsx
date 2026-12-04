import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import SiteFooter from "./components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import { tariffs } from "@/app/lib/tariffs";
import { getMappedVehicles } from "@/app/lib/vehicles";

export const metadata: Metadata = {
  title: "GridMiles | Independent EV Research, Comparison & Ownership Tools",
  description:
    "Compare electric vehicles, calculate charging costs, explore ownership data and find the right EV using independent UK-focused tools and real-world insights.",

  keywords: [
    "electric vehicles",
    "EV comparison",
    "EV charging calculator",
    "EV ownership costs",
    "electric car comparison",
    "UK EVs",
    "EV running costs",
    "EV finder",
    "EV database",
    "GridMiles",
  ],

  openGraph: {
    title: "GridMiles | Independent EV Research, Comparison & Ownership Tools",
    description:
      "Compare electric vehicles, calculate charging costs, explore ownership data and find the right EV using independent UK-focused tools and real-world insights.",
    url: "https://gridmiles.co.uk",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
  },

  alternates: {
    canonical: "https://gridmiles.co.uk",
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
        {/* Hero */}
        <div className="mb-10">
          <div className="mb-8">
            <h1 className="mb-4 text-5xl font-bold md:text-7xl">
              Smarter EV Ownership
              <br />
              Starts Here.
            </h1>

            <p className="max-w-3xl text-slate-400">
              Independent EV ownership tools built for UK drivers. Compare
              vehicles, calculate running costs and find the right EV using
              real-world data and tariffs.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/vehicle-hub"
              className="rounded-xl bg-cyan-600 px-6 py-3 font-medium text-white hover:bg-cyan-700"
            >
              Explore {vehicleCount} Vehicles →
            </Link>

            <Link
              href="/calculator"
              className="rounded-xl border border-slate-700 px-6 py-3 hover:bg-slate-800"
            >
              Use Calculator
            </Link>
          </div>

          <div className="mt-4 inline-flex items-center rounded-full border border-cyan-500/20 bg-cyan-500/10 px-5 py-3 text-sm font-medium text-cyan-200">
            🇬🇧 Designed around real UK EV ownership. No affiliate bias. Just
            the cheapest charging options.
          </div>
        </div>

        {/* Early Access Banner */}
        <div className="mb-4 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-4 text-sm text-cyan-200">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-sm text-slate-200">
              🚀 <strong>Early Access:</strong> GridMiles is currently in
              active development. We're collecting feedback from EV drivers to
              help prioritise new features, vehicle data and ownership tools.
            </p>

            <Link
              href="/feedback"
              className="shrink-0 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-700"
            >
              Leave Feedback →
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="mb-12">
          <div className="mb-8 text-center">
            <h2 className="mb-3 text-3xl font-bold">Choose Your Journey</h2>

            <p className="mx-auto max-w-2xl text-slate-400">
              Whether you're comparing vehicles, calculating charging costs or
              trying to find the right EV, GridMiles helps you make informed
              decisions using real UK data.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 text-4xl">🚗</div>

              <h3 className="mb-3 text-2xl font-bold">Vehicle Hub</h3>

              <p className="mb-6 text-slate-400">
                Explore {vehicles.length} electric vehicles across{" "}
                {manufacturerCount} manufacturers with real-world range,
                charging performance, towing limits and detailed specifications.
              </p>

              <Link
                href="/vehicle-hub"
                className="inline-flex text-cyan-400 hover:text-cyan-300"
              >
                Browse Vehicles →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 text-4xl">💷</div>

              <h3 className="mb-3 text-2xl font-bold">Calculate Costs</h3>

              <p className="mb-6 text-slate-400">
                Estimate annual charging costs using your mileage, EV efficiency
                and real UK electricity tariffs.
              </p>

              <Link
                href="/calculator"
                className="inline-flex text-cyan-400 hover:text-cyan-300"
              >
                Open Calculator →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 text-4xl">⚖️</div>

              <h3 className="mb-3 text-2xl font-bold">Compare EVs</h3>

              <p className="mb-6 text-slate-400">
                Compare range, efficiency, charging speeds, towing capability
                and ownership costs side-by-side.
              </p>

              <Link
                href="/compare"
                className="inline-flex text-cyan-400 hover:text-cyan-300"
              >
                Compare Vehicles →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 text-4xl">🎯</div>

              <h3 className="mb-3 text-2xl font-bold">Find My EV</h3>

              <p className="mb-6 text-slate-400">
                Answer a few questions and receive personalised EV
                recommendations based on your needs.
              </p>

              <Link
                href="/recommend"
                className="inline-flex text-cyan-400 hover:text-cyan-300"
              >
                Get Recommendations →
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <section className="mt-16 mb-24">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
              <div className="text-4xl font-bold text-cyan-400">
                {vehicleCount}
              </div>

              <div className="mt-2 text-sm text-slate-400">Vehicles</div>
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

              <div className="mt-2 text-sm text-slate-400">EV Tariffs</div>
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
        <div className="mb-16 rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <div className="mb-8 text-center">
            <h2 className="mb-3 text-3xl font-bold">Why Trust GridMiles?</h2>

            <p className="mx-auto max-w-3xl text-slate-400">
              Most EV websites make money when you click affiliate links.
              GridMiles is being built to help drivers make better decisions,
              not to push specific vehicles or suppliers.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                No Affiliate Bias
              </h3>

              <p className="text-slate-400">
                Recommendations are based on charging costs, efficiency and
                practicality, not referral commissions.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Built for the UK
              </h3>

              <p className="text-slate-400">
                Designed around real UK EV ownership, including electricity
                tariffs, charging habits, company car considerations and towing
                requirements.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-cyan-400">
                Community Driven
              </h3>

              <p className="text-slate-400">
                Future range and journey insights will come directly from EV
                drivers sharing real-world results.
              </p>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <h2 className="mb-8 text-center text-3xl font-bold">How It Works</h2>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 text-3xl text-cyan-400">1</div>

              <h2 className="mb-2 text-xl font-semibold">Research EVs</h2>

              <p className="text-slate-400">
                Explore {vehicleCount} electric vehicles from{" "}
                {manufacturerCount} manufacturers with real-world range,
                charging performance and ownership data.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 text-3xl text-cyan-400">2</div>

              <h2 className="mb-2 text-xl font-semibold">Compare Options</h2>

              <p className="text-slate-400">
                Compare vehicles side-by-side and discover which EV best suits
                your budget, driving needs and lifestyle.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 text-3xl text-cyan-400">3</div>

              <h2 className="mb-2 text-xl font-semibold">
                Make Smarter Decisions
              </h2>

              <p className="text-slate-400">
                Understand charging costs, EV tariffs and ownership
                considerations using independent UK-focused tools.
              </p>
            </div>
          </div>
        </div>

        {/* Coming Soon */}
        <div className="mb-16">
          <h2 className="mb-8 text-center text-3xl font-bold">Coming Soon</h2>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              ⭐ Best EV Rankings
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              🏕️ Caravan Range Planning
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              📍 EV Trip Planner
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              👥 Community Journey Data
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-8 text-center">
          <h2 className="mb-3 text-3xl font-bold">Start Saving Today</h2>

          <p className="mb-6 text-slate-300">
            Discover how much your EV really costs to run and find cheaper
            charging options.
          </p>

          <Link
            href="/calculator"
            className="inline-block rounded-xl bg-cyan-500 px-8 py-4 font-semibold text-black transition hover:bg-cyan-400"
          >
            Open Calculator
          </Link>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}

export default function Home() {
  return <HomeContent />;
}
