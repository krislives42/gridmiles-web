"use client";

import { useState } from "react";
import Link from "next/link";
import MyGarageDrawer from "@/app/components/MyGarageDrawer";
import ToolsMenu from "@/app/components/ToolsMenu";
import MemberNavPill from "@/app/components/MemberNavPill";
import HomeRouteLauncher from "@/app/components/HomeRouteLauncher";

type BrandPreset = {
  id: string;
  name: string;
  tagline: string;
  domain: string;
  theme: "cyan" | "amber" | "emerald" | "cobalt";
  badgeText: string;
  iconPath: string;
};

const PRESETS: BrandPreset[] = [
  {
    id: "gridmiles",
    name: "GridMiles",
    tagline: "Smarter EV Ownership Decisions",
    domain: "gridmiles.co.uk",
    theme: "cyan",
    badgeText: "Current Baseline",
    iconPath: "M13 2L4 14h7l-1 8 9-12h-7l1-8z",
  },
  {
    id: "SparkMiles",
    name: "SparkMiles",
    tagline: "Real UK EV Weights, Range & Costs",
    domain: "kerbwatt.co.uk",
    theme: "cyan",
    badgeText: "UK Motoring & Towing",
    iconPath: "M4 17h16M6 13l3-6h6l3 6M8 17v2m8-2v2",
  },
  {
    id: "GridPence",
    name: "GridPence",
    tagline: "Real-World Road Efficiency & Tariffs",
    domain: "tarmacwatt.co.uk",
    theme: "amber",
    badgeText: "Empirical / Asphalt",
    iconPath: "M12 3L4 21h4l1.5-4h5l1.5 4h4L12 3zm-1.2 10L12 9.2l1.2 3.8h-2.4z",
  },
  {
    id: "AmpLane",
    name: "AmpLane",
    tagline: "UK Smart Tariff & Running Cost Data",
    domain: "kilopence.co.uk",
    theme: "emerald",
    badgeText: "Financial & Tariffs",
    iconPath: "M15 7a4 4 0 00-7.5 2v3H6v2h1.5v3H6v2h11v-2h-7v-3h5v-2h-5V9a2 2 0 013.8-.8L15 7z",
  },
  {
    id: "WattMiles",
    name: "WattMiles",
    tagline: "Independent UK EV Ownership Tools",
    domain: "velowatt.co.uk",
    theme: "cobalt",
    badgeText: "App-First Brand",
    iconPath: "M4 6l8 13 8-13h-4.2L12 12.5 8.2 6H4z",
  },
];

// Works with both Tailwind v3 utility classes and Tailwind v4 CSS variables
const THEME_CSS = `
  [data-brand-theme="amber"] {
    --color-cyan-200: #fde68a;
    --color-cyan-300: #fcd34d;
    --color-cyan-400: #fbbf24;
    --color-cyan-500: #f59e0b;
    --color-cyan-950: #451a03;
  }
  [data-brand-theme="amber"] .text-cyan-200 { color: #fde68a !important; }
  [data-brand-theme="amber"] .text-cyan-300 { color: #fcd34d !important; }
  [data-brand-theme="amber"] .text-cyan-400 { color: #fbbf24 !important; }
  [data-brand-theme="amber"] .bg-cyan-500 { background-color: #f59e0b !important; }
  [data-brand-theme="amber"] .hover\\:bg-cyan-400:hover { background-color: #fbbf24 !important; }
  [data-brand-theme="amber"] .bg-cyan-500\\/10 { background-color: rgba(245, 158, 11, 0.1) !important; }
  [data-brand-theme="amber"] .bg-cyan-500\\/20 { background-color: rgba(245, 158, 11, 0.2) !important; }
  [data-brand-theme="amber"] .border-cyan-500\\/20 { border-color: rgba(245, 158, 11, 0.2) !important; }
  [data-brand-theme="amber"] .border-cyan-500\\/25 { border-color: rgba(245, 158, 11, 0.25) !important; }
  [data-brand-theme="amber"] .border-cyan-500\\/40 { border-color: rgba(245, 158, 11, 0.4) !important; }
  [data-brand-theme="amber"] .from-cyan-950\\/30 { --tw-gradient-from: rgba(69, 26, 3, 0.35) !important; }

  [data-brand-theme="emerald"] {
    --color-cyan-200: #a7f3d0;
    --color-cyan-300: #6ee7b7;
    --color-cyan-400: #34d399;
    --color-cyan-500: #10b981;
    --color-cyan-950: #022c22;
  }
  [data-brand-theme="emerald"] .text-cyan-200 { color: #a7f3d0 !important; }
  [data-brand-theme="emerald"] .text-cyan-300 { color: #6ee7b7 !important; }
  [data-brand-theme="emerald"] .text-cyan-400 { color: #34d399 !important; }
  [data-brand-theme="emerald"] .bg-cyan-500 { background-color: #10b981 !important; }
  [data-brand-theme="emerald"] .hover\\:bg-cyan-400:hover { background-color: #34d399 !important; }
  [data-brand-theme="emerald"] .bg-cyan-500\\/10 { background-color: rgba(16, 185, 129, 0.1) !important; }
  [data-brand-theme="emerald"] .bg-cyan-500\\/20 { background-color: rgba(16, 185, 129, 0.2) !important; }
  [data-brand-theme="emerald"] .border-cyan-500\\/20 { border-color: rgba(16, 185, 129, 0.2) !important; }
  [data-brand-theme="emerald"] .border-cyan-500\\/25 { border-color: rgba(16, 185, 129, 0.25) !important; }
  [data-brand-theme="emerald"] .border-cyan-500\\/40 { border-color: rgba(16, 185, 129, 0.4) !important; }
  [data-brand-theme="emerald"] .from-cyan-950\\/30 { --tw-gradient-from: rgba(2, 44, 34, 0.35) !important; }

  [data-brand-theme="cobalt"] {
    --color-cyan-200: #bfdbfe;
    --color-cyan-300: #93c5fd;
    --color-cyan-400: #60a5fa;
    --color-cyan-500: #3b82f6;
    --color-cyan-950: #172554;
  }
  [data-brand-theme="cobalt"] .text-cyan-200 { color: #bfdbfe !important; }
  [data-brand-theme="cobalt"] .text-cyan-300 { color: #93c5fd !important; }
  [data-brand-theme="cobalt"] .text-cyan-400 { color: #60a5fa !important; }
  [data-brand-theme="cobalt"] .bg-cyan-500 { background-color: #3b82f6 !important; }
  [data-brand-theme="cobalt"] .hover\\:bg-cyan-400:hover { background-color: #60a5fa !important; }
  [data-brand-theme="cobalt"] .bg-cyan-500\\/10 { background-color: rgba(59, 130, 246, 0.1) !important; }
  [data-brand-theme="cobalt"] .bg-cyan-500\\/20 { background-color: rgba(59, 130, 246, 0.2) !important; }
  [data-brand-theme="cobalt"] .border-cyan-500\\/20 { border-color: rgba(59, 130, 246, 0.2) !important; }
  [data-brand-theme="cobalt"] .border-cyan-500\\/25 { border-color: rgba(59, 130, 246, 0.25) !important; }
  [data-brand-theme="cobalt"] .border-cyan-500\\/40 { border-color: rgba(59, 130, 246, 0.4) !important; }
  [data-brand-theme="cobalt"] .from-cyan-950\\/30 { --tw-gradient-from: rgba(23, 37, 84, 0.35) !important; }
`;

function BrandWordmark({
  name,
  tagline,
  iconPath,
}: {
  name: string;
  tagline: string;
  iconPath: string;
}) {
  // Split CamelCase words (e.g. "KerbWatt" -> ["Kerb", "Watt"]) for two-tone styling
  const parts = name.match(/([A-Z][a-z]+|[A-Z]+(?=[A-Z]|$))/g) || [name];
  const firstPart = parts[0] ?? name;
  const restPart = parts.slice(1).join("");

  return (
    <div className="flex items-center gap-3 select-none">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/15 text-cyan-400 shadow-inner">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <path d={iconPath} />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="text-2xl font-extrabold tracking-tight text-white">
          {firstPart}
          {restPart && <span className="text-cyan-400">{restPart}</span>}
        </div>
        <div className="text-[11px] font-medium tracking-wide text-slate-400">
          {tagline}
        </div>
      </div>
    </div>
  );
}

export default function BrandPreviewShell({
  vehicles,
  tariffCount,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  vehicles: any[];
  tariffCount: number;
}) {
  const [selectedId, setSelectedId] = useState<string>("kerbwatt");
  const [customName, setCustomName] = useState<string>("");
  const [themeOverride, setThemeOverride] = useState<
    BrandPreset["theme"] | null
  >(null);

  const activePreset =
    PRESETS.find((p) => p.id === selectedId) ?? PRESETS[0];
  const displayName = customName.trim() || activePreset.name;
  const activeTheme = themeOverride ?? activePreset.theme;
  const displayDomain = `${displayName.toLowerCase().replace(/[^a-z0-9]/g, "")}.co.uk`;

  const vehicleCount = vehicles.length;
  const manufacturerCount = new Set(vehicles.map((v) => v.make)).size;

  return (
    <div data-brand-theme={activeTheme} className="min-h-screen bg-slate-950 text-white">
      <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />

      {/* Sticky Brand & Palette Switcher Bar */}
      <div className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 rounded bg-slate-800 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Brand Lab
            </span>
            {PRESETS.map((preset) => {
              const isSelected = preset.id === selectedId && !customName.trim();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(preset.id);
                    setCustomName("");
                    setThemeOverride(null);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? "bg-cyan-500 text-black"
                      : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500 hover:text-white"
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Or type any name..."
              className="w-40 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />

            <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2 py-1">
              {(["cyan", "amber", "emerald", "cobalt"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  title={`Switch palette to ${t}`}
                  onClick={() => setThemeOverride(t)}
                  className={`h-4 w-4 rounded-full border transition ${
                    activeTheme === t
                      ? "scale-110 border-white"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                  style={{
                    backgroundColor:
                      t === "cyan"
                        ? "#06b6d4"
                        : t === "amber"
                        ? "#f59e0b"
                        : t === "emerald"
                        ? "#10b981"
                        : "#3b82f6",
                  }}
                />
              ))}
            </div>

            <Link
              href="/"
              className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-400 hover:text-white"
            >
              Exit Preview
            </Link>
          </div>
        </div>
      </div>

      {/* Exact SiteLayout + HomeContent Structure */}
      <div className="mx-auto max-w-7xl px-6 py-3">
        <header className="mb-6 border-b border-slate-800 pb-3">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link href="/brand-preview" className="flex shrink-0 items-center">
              <BrandWordmark
                name={displayName}
                tagline={activePreset.tagline}
                iconPath={activePreset.iconPath}
              />
            </Link>

            <nav className="flex flex-wrap items-center gap-6 text-sm font-medium">
              <Link
                href="/vehicle-hub"
                className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
              >
                Vehicle Hub
              </Link>
              <Link
                href="/compare"
                className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
              >
                Compare
              </Link>
              <ToolsMenu />
              <Link
                href="/recommend"
                className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
              >
                Find My EV
              </Link>
              <Link
                href="/guide"
                className="whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
              >
                Guides
              </Link>
              <MyGarageDrawer />
              <MemberNavPill />
            </nav>
          </div>
        </header>

        <div className="space-y-16">
          {/* Split Hero */}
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
                <div className="mt-2 text-sm text-slate-400">
                  Smart EV Tariffs
                </div>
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
              <h2 className="mb-3 text-3xl font-bold">
                Why Trust {displayName}?
              </h2>
              <p className="mx-auto max-w-3xl text-slate-400">
                Most EV websites make money when you click affiliate links.{" "}
                {displayName} is built to help UK drivers make better
                decisions—not to push specific vehicles, finance deals, or
                energy suppliers.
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

          {/* Dynamic Footer */}
          <footer className="mt-20 border-t border-slate-800 pt-10">
            <div className="flex flex-col items-center justify-between gap-4 text-sm text-slate-400 md:flex-row">
              <div>
                <span className="font-bold uppercase tracking-wider text-cyan-400">
                  {displayName}
                </span>{" "}
                — Independent EV ownership tools for UK drivers.
              </div>
              <div>feedback@{displayDomain}</div>
            </div>
            <div className="mt-6 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
              <p>© 2026 {displayName}. All rights reserved.</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
