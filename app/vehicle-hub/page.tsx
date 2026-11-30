"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

import { vehicles } from "@/app/data";

export default function VehiclesPage() {
  const manufacturers = [...new Set(vehicles.map((v) => v.make))].sort();
const bodyTypes = [
  "All",
  ...new Set(
    vehicles
      .map((v) => v.bodyType ?? "")
      .filter(Boolean)
  ),
];
  const suvCount = vehicles.filter((v) => v.bodyType === "SUV").length;
  const saloonCount = vehicles.filter((v) => v.bodyType === "Saloon").length;
  const estateCount = vehicles.filter((v) => v.bodyType === "Estate").length;
const [search, setSearch] = useState("");
const [manufacturerFilter, setManufacturerFilter] = useState("All");
const [bodyTypeFilter, setBodyTypeFilter] = useState("All");
const chipClass = (active: boolean) =>
  active
    ? "rounded-full bg-cyan-600 px-4 py-2 text-sm cursor-pointer transition hover:bg-cyan-500"
    : "rounded-full border border-slate-700 px-4 py-2 text-sm bg-slate-900 cursor-pointer transition hover:border-cyan-500 hover:text-cyan-400";

const filteredVehicles = useMemo(() => {
  return vehicles
    .filter((vehicle) => {
      const searchText =
        `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.toLowerCase();

      const matchesSearch =
        searchText.includes(search.toLowerCase());

      const matchesManufacturer =
        manufacturerFilter === "All" ||
        vehicle.make === manufacturerFilter;

      const matchesBodyType =
        bodyTypeFilter === "All" ||
        vehicle.bodyType === bodyTypeFilter;

      return (
        matchesSearch &&
        matchesManufacturer &&
        matchesBodyType
      );
    })
    .sort((a, b) =>
      `${a.make} ${a.model}`.localeCompare(
        `${b.make} ${b.model}`
      )
    );
}, [
  search,
  manufacturerFilter,
  bodyTypeFilter,
]);

  return (
    <SiteLayout>
      <div className="space-y-12">
        {/* Hero */}

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8 lg:p-12">
          <div className="max-w-3xl">
            <p className="text-cyan-400 font-medium mb-3">
              Vehicle Hub
            </p>

            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              Explore Electric Vehicles
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed">
              Browse the GridMiles Vehicle Hub. Compare
              specifications, towing capacities, charging speeds,
              battery sizes and real-world range estimates across
              the UK's leading electric vehicles.
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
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
            </div>
          </div>
        </section>

        {/* Stats */}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Vehicles"
            value={vehicles.length.toString()}
          />

          <StatCard
            label="Manufacturers"
            value={manufacturers.length.toString()}
          />

          <StatCard
            label="SUVs"
            value={suvCount.toString()}
          />

          <StatCard
            label="Saloons"
            value={saloonCount.toString()}
          />
        </section>
<section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
  <div className="grid md:grid-cols-3 gap-4">

    <input
      type="text"
      placeholder="Search vehicles..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="rounded-xl bg-slate-800 border border-slate-700 px-4 py-3"
    />

    <select
      value={manufacturerFilter}
      onChange={(e) =>
        setManufacturerFilter(e.target.value)
      }
      className="rounded-xl bg-slate-800 border border-slate-700 px-4 py-3"
    >
      <option>All</option>

      {manufacturers.map((manufacturer) => (
        <option
          key={manufacturer}
          value={manufacturer}
        >
          {manufacturer}
        </option>
      ))}
    </select>

    <select
      value={bodyTypeFilter}
      onChange={(e) =>
        setBodyTypeFilter(e.target.value)
      }
      className="rounded-xl bg-slate-800 border border-slate-700 px-4 py-3"
    >
      {bodyTypes.map((type) => (
        <option
          key={type}
          value={type}
        >
          {type}
        </option>
      ))}
    </select>

  </div>
</section>
        {/* Manufacturers */}

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              Browse by Manufacturer
            </h2>

            <p className="text-sm text-slate-400">
              {manufacturers.length} manufacturers
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
  onClick={() => setManufacturerFilter("All")}
  className={chipClass(manufacturerFilter === "All")}
>
  All
</button>
            {manufacturers.map((manufacturer) => (
              <button onClick={() =>
  setManufacturerFilter(manufacturer)
}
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
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              All Vehicles
            </h2>

            <p className="text-sm text-slate-400">
              {filteredVehicles.length} vehicles found
            </p>
          </div>

  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
  {filteredVehicles.map((vehicle) => (
    <Link
      key={vehicle.slug}
      href={`/vehicles/${vehicle.slug}?source=vehicle-hub`}
      className="rounded-3xl border border-slate-800 bg-slate-900 p-6 hover:border-cyan-500 transition"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-cyan-400 text-sm font-medium">
            {vehicle.make}
          </p>

          <h3 className="text-xl font-bold">
            {vehicle.model}
          </h3>

          <p className="text-slate-400">
            {vehicle.variant}
          </p>
        </div>

        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">
          {vehicle.bodyType}
        </span>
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
          <span>{vehicle.dcCharge ?? "N/A"} kW</span>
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

      <div className="flex items-center justify-between mt-6">
        <span className="font-semibold">
          {vehicle.price
            ? `£${vehicle.price.toLocaleString()}`
            : "Price TBC"}
        </span>

        <span className="text-cyan-400 text-sm">
          View Vehicle →
        </span>
      </div>
    </Link>
  ))}

</div>
        </section>

        {/* Quick Links */}

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold mb-4">
            Not Sure Where To Start?
          </h2>

          <p className="text-slate-300 mb-6">
            Use GridMiles tools to compare vehicles directly
            or get personalised recommendations based on
            your driving habits.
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
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-slate-400 text-sm">{label}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}