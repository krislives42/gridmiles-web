import type { Metadata } from "next";
import Link from "next/link";

import SiteFooter from "../components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";

export const metadata: Metadata = {
  title: "EV Buying & Ownership Guides | GridMiles",
  description:
    "Explore EV ownership guides covering UK EV electricity tariffs, towing, range, rapid charging, family practicality, city driving, VED tax rules and running costs.",
  alternates: {
    canonical: "https://www.gridmiles.co.uk/guide",
  },
};

const guides = [
   {
    title: "Best UK EV Electricity Tariffs",
    description:
      "Compare live UK smart EV tariffs by off-peak night rate, daytime peak rate, standing charge and estimated annual charging cost.",
    href: "/guide/ev-tariffs",
    icon: "🔌",
  },
  {
  title: "EV Charging Without a Driveway",
  description:
    "How to use cross-pavement gullies, claim the £500 OZEV on-street grant, and navigate England's October 2026 permitted development rules.",
  href: "/guide/ev-charging-without-a-driveway",
  icon: "🛤️",
},
{
  title: "EV BiK Tax & Salary Sacrifice Guide",
  description:
    "Confirmed UK electric company car BiK rates from 2026/27 (4%) to 2030/31 (10%), PHEV tax changes, and an interactive tax estimator.",
  href: "/guide/company-car-bik-salary-sacrifice",
  icon: "💼",
},
  {
  title: "UK Electric Car Grant Eligible EVs",
  description:
    "Compare every new EV eligible for £3,750 (Band 1) or £1,500 (Band 2) off under the UK Government Electric Car Grant.",
  href: "/guide/electric-car-grant-eligible-evs",
  icon: "🇬🇧",
},

  {
    title: "Best Electric Cars for Towing",
    description:
      "Compare towing capacity, real-world range and efficiency to find the best EV for caravans, trailers and towing duties.",
    href: "/guide/best-electric-cars-for-towing",
    icon: "🏕️",
  },
  {
    title: "Electric Cars With Over 200 Miles Range",
    description:
      "Explore EVs capable of delivering more than 200 miles of real-world driving range.",
    href: "/guide/electric-cars-with-200-mile-range",
    icon: "🔋",
  },
  {
    title: "Cheapest Electric Cars to Run",
    description:
      "Discover the most efficient electric vehicles and compare likely running costs across home and public tariffs.",
    href: "/guide/cheapest-electric-cars-to-run",
    icon: "💷",
  },
  {
    title: "Fastest Charging Electric Cars",
    description:
      "Compare peak DC charging speeds, battery sizes and estimated miles added per 15-minute rapid charge stop.",
    href: "/guide/fastest-charging-electric-cars",
    icon: "⚡",
  },
  {
    title: "Best 7-Seat & Family Electric Cars",
    description:
      "Explore 6 and 7-seater EVs alongside spacious family SUVs and estates with 500+ litres of boot space.",
    href: "/guide/best-family-electric-cars",
    icon: "👨‍👩‍👧‍👦",
  },
  {
    title: "Best Electric Cars Under £50,000",
    description:
      "Compare qualifying EVs priced at £50,000 or less to avoid the £440/year Expensive Car Supplement (luxury VED).",
    href: "/guide/electric-cars-under-50000-luxury-tax",
    icon: "🛡️",
  },
  {
    title: "Best Small & City Electric Cars",
    description:
      "Compare nimble, easy-to-park compact EVs built for UK town driving, tight parking bays and low running costs.",
    href: "/guide/best-small-city-electric-cars",
    icon: "🏙️",
  },
];

export default function GuidesPage() {
  return (
    <SiteLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-12">
          <p className="text-cyan-400 text-sm font-medium uppercase tracking-wider">
            GridMiles Guides
          </p>

          <h1 className="text-4xl lg:text-5xl font-bold mt-2 mb-4">
            Electric Vehicle Buying & Ownership Guides
          </h1>

          <p className="text-slate-300 text-lg max-w-3xl">
            Independent guides designed to help UK drivers research electric
            vehicles, compare ownership costs and find the right EV for their
            lifestyle.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {guides.map((guide) => (
            <Link
              key={guide.href}
              href={guide.href}
              className="group rounded-3xl border border-slate-800 bg-slate-900 p-6 transition-all hover:border-cyan-500 hover:-translate-y-1"
            >
              <div className="text-4xl mb-4">{guide.icon}</div>

              <h2 className="text-xl font-bold mb-3 group-hover:text-cyan-400 transition">
                {guide.title}
              </h2>

              <p className="text-slate-400 mb-6">{guide.description}</p>

              <span className="text-cyan-400 font-medium">Read Guide →</span>
            </Link>
          ))}
        </div>

        <section className="mt-16 rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold mb-4">Why Use GridMiles?</h2>

          <div className="space-y-4 text-slate-300">
            <p>
              GridMiles is designed to provide independent EV research and
              comparison tools for UK drivers. Our guides use the same vehicle
              data powering the Vehicle Hub, Compare EVs and Find My EV tools.
            </p>

            <p>
              Whether you're looking for a long-range EV, comparing ownership
              costs or researching towing capabilities, our guides help you find
              vehicles that match your requirements.
            </p>
          </div>
        </section>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/vehicle-hub"
            className="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
          >
            Vehicle Hub
          </Link>

          <Link
            href="/compare"
            className="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
          >
            Compare EVs
          </Link>

          <Link
            href="/recommend"
            className="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
          >
            Find My EV
          </Link>

          <Link
            href="/calculator"
            className="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
          >
            Cost Calculator
          </Link>
        </div>

        <SiteFooter />
      </div>
    </SiteLayout>
  );
}
