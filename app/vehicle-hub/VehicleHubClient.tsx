"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import GrantPriceBlock from "@/app/components/vehicles/GrantPriceBlock";
import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import { getEffectivePurchasePrice } from "@/app/lib/ukTaxConstants";
import { Vehicle } from "@/app/types/vehicle";

type VehicleHubClientProps = {
  vehicles: Vehicle[];
};

export default function VehicleHubClient({
  vehicles,
}: VehicleHubClientProps) {
  const manufacturers = [...new Set(vehicles.map((v) => v.make))].sort();
  const [sortBy, setSortBy] = useState("name");

  const maxAvailablePrice = Math.max(
    100000,
    Math.ceil(Math.max(...vehicles.map((v) => v.price ?? 0)) / 10000) * 10000
  );
  const [maxPrice, setMaxPrice] = useState<number>(maxAvailablePrice);

  const bodyTypes = [
    "All",
    ...new Set(vehicles.map((v) => v.bodyType ?? "").filter(Boolean)),
  ];

  const suvCount = vehicles.filter((v) => v.bodyType === "SUV").length;
  const saloonCount = vehicles.filter((v) => v.bodyType === "Saloon").length;
  const grantEligibleCount = vehicles.filter(
    (v) => v.electricCarGrantBand !== null
  ).length;

  const [priceType, setPriceType] = useState<"new" | "used">("new");
  const [search, setSearch] = useState("");
  const [manufacturerFilter, setManufacturerFilter] = useState("All");
  const [bodyTypeFilter, setBodyTypeFilter] = useState("All");
  const [rangeFilter, setRangeFilter] = useState("All");
  const [towFilter, setTowFilter] = useState("All");

  // Feature quick-filters
  const [grantOnly, setGrantOnly] = useState(false);
  const [v2lOnly, setV2lOnly] = useState(false);
  const [heatPumpOnly, setHeatPumpOnly] = useState(false);

  // Track up to 2 vehicle slugs selected for side-by-side comparison
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);

  const toggleCompareSelection = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((item) => item !== slug);
      }
      if (prev.length >= 2) {
        return [prev[1], slug];
      }
      return [...prev, slug];
    });
  };

  const selectedVehicles = selectedSlugs
    .map((slug) => vehicles.find((v) => v.slug === slug))
    .filter((v): v is Vehicle => Boolean(v));

  const compareHref =
    selectedVehicles.length === 2
      ? `/compare?vehicle=${selectedVehicles[0].slug}&vs=${selectedVehicles[1].slug}`
      : selectedVehicles.length === 1
        ? `/compare?vehicle=${selectedVehicles[0].slug}`
        : "/compare";

  const chipClass = (active: boolean) =>
    active
      ? "rounded-full bg-cyan-600 px-4 py-2 text-sm font-medium text-white cursor-pointer transition hover:bg-cyan-500"
      : "rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 bg-slate-900 cursor-pointer transition hover:border-cyan-500 hover:text-cyan-400";

  const getComparablePrice = (vehicle: Vehicle): number => {
    if (priceType === "used") {
      return vehicle.estimatedUsedPrice ?? vehicle.price ?? 999999;
    }
    return (
      getEffectivePurchasePrice(vehicle.price, vehicle.electricCarGrantBand) ??
      999999
    );
  };

  const filteredVehicles = useMemo(() => {
    return vehicles
      .filter((vehicle) => {
        const searchText =
          `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.toLowerCase();

        const matchesSearch = searchText.includes(search.toLowerCase());

        const matchesManufacturer =
          manufacturerFilter === "All" || vehicle.make === manufacturerFilter;

        const matchesBodyType =
          bodyTypeFilter === "All" || vehicle.bodyType === bodyTypeFilter;

        const matchesRange =
          rangeFilter === "All" ||
          (vehicle.rangeReal ?? 0) >= Number(rangeFilter);

        const matchesTow =
          towFilter === "All" || (vehicle.towLimit ?? 0) >= Number(towFilter);

        const matchesPrice = getComparablePrice(vehicle) <= maxPrice;

        const matchesGrant =
          !grantOnly || vehicle.electricCarGrantBand !== null;

        const matchesV2l = !v2lOnly || vehicle.v2lCapable;

        const matchesHeatPump = !heatPumpOnly || vehicle.heatPumpStandard;

        return (
          matchesSearch &&
          matchesManufacturer &&
          matchesBodyType &&
          matchesRange &&
          matchesTow &&
          matchesPrice &&
          matchesGrant &&
          matchesV2l &&
          matchesHeatPump
        );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "price-low":
            return getComparablePrice(a) - getComparablePrice(b);

          case "price-high":
            return getComparablePrice(b) - getComparablePrice(a);

          case "range":
            return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);

          case "tow":
            return (b.towLimit ?? 0) - (a.towLimit ?? 0);

          case "efficiency":
            return (b.efficiency ?? 0) - (a.efficiency ?? 0);

          case "charge":
            return (b.dcCharge ?? 0) - (a.dcCharge ?? 0);

          default:
            return `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`);
        }
      });
  }, [
    search,
    manufacturerFilter,
    bodyTypeFilter,
    rangeFilter,
    towFilter,
    sortBy,
    maxPrice,
    priceType,
    grantOnly,
    v2lOnly,
    heatPumpOnly,
    vehicles,
  ]);

  return (
    <SiteLayout>
      <div className="space-y-12 pb-24">
        <div className="mb-8">
          <h1 className="mb-4 text-5xl font-bold">Vehicle Hub</h1>

          <p className="max-w-3xl text-slate-400">
            Browse and compare electric vehicles from {manufacturers.length}{" "}
            manufacturers. Explore range, charging performance, towing
            capability, efficiency and ownership costs across the UK's leading
            EVs.
          </p>
        </div>

        {/* Hero */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8 lg:p-12">
          <div className="max-w-3xl">
            <h2 className="mb-6 text-4xl font-bold">
              Explore Electric Vehicles
            </h2>

            <p className="text-lg leading-relaxed text-slate-300">
              Browse {vehicles.length} electric vehicles from{" "}
              {manufacturers.length} manufacturers. Compare specifications,
              towing capacities, charging performance and real-world range
              estimates across the UK's leading electric vehicles.
            </p>

            <div className="mt-6">
              <p className="mb-3 text-sm font-medium text-slate-400">
                Explore EV Brands
              </p>

              <div className="flex flex-wrap gap-2">
                {manufacturers.map((manufacturer) => (
                  <Link
                    key={manufacturer}
                    href={`/manufacturers/${manufacturer.toLowerCase()}`}
                    className="rounded-full border border-slate-700 px-3 py-1 text-sm hover:border-cyan-500 hover:text-cyan-400"
                  >
                    {manufacturer}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/compare"
                className="rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700"
              >
                Compare Vehicles
              </Link>

              <Link
                href="/recommend"
                className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
              >
                Find Your EV
              </Link>

              {grantEligibleCount > 0 && (
                <Link
                  href="/guide/electric-car-grant-eligible-evs"
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 font-medium text-emerald-300 hover:bg-emerald-500/20"
                >
                  UK EV Grant Guide ({grantEligibleCount}) →
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Vehicles" value={vehicles.length.toString()} />
          <StatCard
            label="Manufacturers"
            value={manufacturers.length.toString()}
          />
          <StatCard label="SUVs" value={suvCount.toString()} />
          <StatCard label="Saloons" value={saloonCount.toString()} />
        </section>

        {/* Filters */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <input
              type="text"
              placeholder="Search vehicles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            />

            <select
              value={manufacturerFilter}
              onChange={(e) => setManufacturerFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              <option value="All">All Manufacturers</option>

              {manufacturers.map((manufacturer) => (
                <option key={manufacturer} value={manufacturer}>
                  {manufacturer}
                </option>
              ))}
            </select>

            <select
              value={bodyTypeFilter}
              onChange={(e) => setBodyTypeFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              {bodyTypes.map((type) => (
                <option key={type} value={type}>
                  {type === "All" ? "All Body Types" : type}
                </option>
              ))}
            </select>

            <select
              value={rangeFilter}
              onChange={(e) => setRangeFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              <option value="All">All Ranges</option>
              <option value="300">300+ Miles</option>
              <option value="350">350+ Miles</option>
              <option value="400">400+ Miles</option>
            </select>

            <select
              value={towFilter}
              onChange={(e) => setTowFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
            >
              <option value="All">All Towing</option>
              <option value="1000">1000kg+</option>
              <option value="1500">1500kg+</option>
              <option value="2000">2000kg+</option>
              <option value="2500">2500kg+</option>
            </select>

            {/* Budget Type & Feature Toggles */}
            <div className="col-span-full flex flex-col gap-4 pt-2 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Budget Type
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPriceType("new")}
                    className={chipClass(priceType === "new")}
                  >
                    New Cars
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPriceType("used");
                      setGrantOnly(false);
                    }}
                    className={chipClass(priceType === "used")}
                  >
                    Used Cars
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  UK Incentives & Features
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPriceType("new");
                      setGrantOnly((prev) => !prev);
                    }}
                    className={
                      grantOnly
                        ? "cursor-pointer rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500"
                        : "cursor-pointer rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-500 hover:text-emerald-400"
                    }
                  >
                    🇬🇧 UK EV Grant ({grantEligibleCount})
                  </button>

                  <button
                    type="button"
                    onClick={() => setV2lOnly((prev) => !prev)}
                    className={chipClass(v2lOnly)}
                  >
                    ⚡ V2L Power Output
                  </button>

                  <button
                    type="button"
                    onClick={() => setHeatPumpOnly((prev) => !prev)}
                    className={chipClass(heatPumpOnly)}
                  >
                    🌡️ Heat Pump Standard
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-full pt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm text-slate-400">
                Maximum {priceType === "new" ? "New (After Grant)" : "Used"}{" "}
                Budget:
              </span>

              <span className="text-sm font-medium text-cyan-400">
                £{maxPrice.toLocaleString()}
              </span>
            </div>

            <input
              type="range"
              min="20000"
              max={maxAvailablePrice}
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        </section>

        {/* Manufacturers */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Browse by Manufacturer</h2>

            <p className="text-sm text-slate-400">
              {manufacturers.length} manufacturers
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setManufacturerFilter("All")}
              className={chipClass(manufacturerFilter === "All")}
            >
              All
            </button>
            {manufacturers.map((manufacturer) => (
              <button
                type="button"
                onClick={() => setManufacturerFilter(manufacturer)}
                key={manufacturer}
                className={chipClass(manufacturerFilter === manufacturer)}
              >
                {manufacturer}
              </button>
            ))}
          </div>
        </section>

        {/* Vehicle Grid */}
        <section>
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold">All Vehicles</h2>
              <p className="mt-1 text-xs text-slate-400">
                Tip: Select up to two vehicles to compare them side-by-side.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <p className="text-sm text-slate-400">
                {filteredVehicles.length} vehicles found
              </p>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="name">Name</option>
                <option value="price-low">Price ↑</option>
                <option value="price-high">Price ↓</option>
                <option value="range">Range</option>
                <option value="tow">Towing</option>
                <option value="efficiency">Efficiency</option>
                <option value="charge">Charging Speed</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredVehicles.map((vehicle) => {
              const isSelected = selectedSlugs.includes(vehicle.slug);

              return (
                <div
                  key={vehicle.slug}
                  className={`flex flex-col justify-between rounded-3xl border bg-slate-900 p-6 transition ${
                    isSelected
                      ? "border-cyan-500 ring-1 ring-cyan-500/40"
                      : "border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="mb-4 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-cyan-400">
                          {vehicle.make}
                        </p>

                        <Link
                          href={`/vehicles/${vehicle.slug}?source=vehicle-hub`}
                          className="group"
                        >
                          <h3 className="text-xl font-bold transition group-hover:text-cyan-400">
                            {vehicle.model}
                          </h3>
                          <p className="text-slate-400">{vehicle.variant}</p>
                        </Link>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">
                          {vehicle.bodyType}
                        </span>
                        <div className="flex gap-1">
                          {vehicle.v2lCapable && (
                            <span
                              title="Vehicle-to-Load (V2L) power output"
                              className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300"
                            >
                              V2L
                            </span>
                          )}
                          {vehicle.heatPumpStandard && (
                            <span
                              title="Standard Heat Pump"
                              className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300"
                            >
                              Heat Pump
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-slate-300">
                      <div className="flex justify-between">
                        <span>Real Range</span>
                        <span>{vehicle.rangeReal ?? "N/A"} mi</span>
                      </div>

                      <div className="flex justify-between">
                        <span>Battery</span>
                        <span>{vehicle.batterySize ?? "N/A"} kWh</span>
                      </div>

                      <div className="flex justify-between">
                        <span>Charging</span>
                        <span>
                          {vehicle.dcCharge ? `${vehicle.dcCharge} kW` : "N/A"}
                          {vehicle.charging10to80Mins
                            ? ` (${vehicle.charging10to80Mins}m)`
                            : ""}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span>Towing</span>
                        <span>
                          {vehicle.towLimit
                            ? `${vehicle.towLimit} kg`
                            : "Not Rated"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-800 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        {priceType === "used" ? (
                          <p className="font-semibold">
                            £
                            {(
                              vehicle.estimatedUsedPrice ?? vehicle.price
                            )?.toLocaleString() ?? "TBC"}
                          </p>
                        ) : (
                          <>
                            <GrantPriceBlock
                              price={vehicle.price}
                              grantBand={vehicle.electricCarGrantBand}
                              compact
                            />
                            {vehicle.estimatedUsedPrice && (
                              <p className="mt-0.5 text-xs text-slate-400">
                                Used from £
                                {vehicle.estimatedUsedPrice.toLocaleString()}
                              </p>
                            )}
                          </>
                        )}
                      </div>

                      <Link
                        href={`/vehicles/${vehicle.slug}?source=vehicle-hub`}
                        className="shrink-0 text-sm text-cyan-400 hover:text-cyan-300"
                      >
                        View Vehicle →
                      </Link>
                    </div>

                    {/* Quick Deep-Link Actions */}
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompareSelection(vehicle.slug)}
                        className={`flex-1 cursor-pointer rounded-xl px-3 py-2 text-xs font-medium transition ${
                          isSelected
                            ? "bg-cyan-600 text-white hover:bg-cyan-500"
                            : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-cyan-500 hover:text-cyan-400"
                        }`}
                      >
                        {isSelected ? "✓ Selected" : "+ Compare"}
                      </button>

                      <Link
                        href={`/calculator?vehicle=${vehicle.slug}`}
                        className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-center text-xs font-medium text-slate-300 transition hover:border-cyan-500 hover:text-cyan-400"
                      >
                        Running Costs
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Links */}
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="mb-4 text-2xl font-bold">Not Sure Where To Start?</h2>

          <p className="mb-6 text-slate-300">
            Use GridMiles tools to compare vehicles directly or get personalised
            recommendations based on your driving habits.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/recommend"
              className="rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700"
            >
              Get Recommendations
            </Link>

            <Link
              href="/compare"
              className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
            >
              Compare Vehicles
            </Link>

            <Link
              href="/calculator"
              className="rounded-xl border border-slate-700 px-5 py-3 hover:bg-slate-800"
            >
              Calculate Running Costs
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="mb-4 text-2xl font-bold">Missing Something?</h2>

          <p className="mb-6 text-slate-300">
            Found incorrect vehicle data, spotted a bug, or want to suggest a
            feature? Help shape future GridMiles updates.
          </p>

          <Link
            href="/feedback"
            className="inline-flex rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700"
          >
            Leave Feedback →
          </Link>
        </section>
      </div>

      {/* Floating Comparison Bar */}
      {selectedVehicles.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-50 w-[95%] max-w-3xl -translate-x-1/2 rounded-2xl border border-cyan-500/40 bg-slate-900/95 p-4 shadow-2xl shadow-black/80 backdrop-blur-md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-cyan-400">
                Compare ({selectedVehicles.length}/2):
              </span>

              {selectedVehicles.map((v) => (
                <span
                  key={v.slug}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-xs text-white"
                >
                  {v.make} {v.model} {v.variant}
                  <button
                    type="button"
                    onClick={() => toggleCompareSelection(v.slug)}
                    className="cursor-pointer text-slate-400 hover:text-white"
                    aria-label={`Remove ${v.make} ${v.model}`}
                  >
                    ✕
                  </button>
                </span>
              ))}

              {selectedVehicles.length === 1 && (
                <span className="text-xs text-slate-400">
                  Select 1 more or compare now
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedSlugs([])}
                className="cursor-pointer rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Clear
              </button>

              <Link
                href={compareHref}
                className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-black transition hover:bg-cyan-400"
              >
                {selectedVehicles.length === 2
                  ? "Compare Both →"
                  : "Open in Compare →"}
              </Link>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </SiteLayout>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
