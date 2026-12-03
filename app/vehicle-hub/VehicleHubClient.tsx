"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

import { Vehicle } from "@/app/types/vehicle";

type VehicleHubClientProps = {
  vehicles: Vehicle[];
};


export default function VehicleHubClient({
  vehicles,
}: VehicleHubClientProps) {
  const manufacturers = [...new Set(vehicles.map((v) => v.make))].sort();
  const [sortBy, setSortBy] = useState("name");
  const [maxPrice, setMaxPrice] = useState(100000);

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
  const [priceType, setPriceType] = useState<"new" | "used">("new");

const [search, setSearch] = useState("");
const [manufacturerFilter, setManufacturerFilter] = useState("All");
const [bodyTypeFilter, setBodyTypeFilter] = useState("All");
const [rangeFilter, setRangeFilter] = useState("All");
const [towFilter, setTowFilter] = useState("All");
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
        
const matchesRange =
  rangeFilter === "All" ||
  (vehicle.rangeReal ?? 0) >= Number(rangeFilter);

const matchesTow =
  towFilter === "All" ||
  (vehicle.towLimit ?? 0) >= Number(towFilter);
const vehiclePrice =
  priceType === "used"
    ? vehicle.estimatedUsedPrice ?? vehicle.price ?? 999999
    : vehicle.price ?? 999999;

const matchesPrice = vehiclePrice <= maxPrice;
 

     return (
  matchesSearch &&
  matchesManufacturer &&
  matchesBodyType &&
  matchesRange &&
  matchesTow &&
  matchesPrice
);
    })
    .sort((a, b) => {
  switch (sortBy) {
    case "price-low":
  return (
    (priceType === "used"
      ? a.estimatedUsedPrice ?? a.price ?? 0
      : a.price ?? 0) -
    (priceType === "used"
      ? b.estimatedUsedPrice ?? b.price ?? 0
      : b.price ?? 0)
  );

case "price-high":
  return (
    (priceType === "used"
      ? b.estimatedUsedPrice ?? b.price ?? 0
      : b.price ?? 0) -
    (priceType === "used"
      ? a.estimatedUsedPrice ?? a.price ?? 0
      : a.price ?? 0)
  );

    case "range":
      return (b.rangeReal ?? 0) - (a.rangeReal ?? 0);

    case "tow":
      return (b.towLimit ?? 0) - (a.towLimit ?? 0);

    case "efficiency":
      return (b.efficiency ?? 0) - (a.efficiency ?? 0);

    case "charge":
      return (b.dcCharge ?? 0) - (a.dcCharge ?? 0);

    default:
      return `${a.make} ${a.model}`.localeCompare(
        `${b.make} ${b.model}`
      );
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
]);

  return (
    <SiteLayout>
      <div className="space-y-12">
     <div className="mb-8">
  <h1 className="mb-4 text-5xl font-bold">
    Vehicle Hub
  </h1>

  <p className="max-w-3xl text-slate-400">
    Browse and compare electric vehicles from 29 manufacturers.
    Explore range, charging performance, towing capability,
    efficiency and ownership costs across the UK's leading EVs.
  </p>
</div>
        {/* Hero */}

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8 lg:p-12">
          <div className="max-w-3xl">
      
            <h2 className="text-4xl font-bold mb-6">
  Explore Electric Vehicles
</h2>

<p className="text-slate-300 text-lg leading-relaxed">
  Browse {vehicles.length} electric vehicles from{" "}
  {manufacturers.length} manufacturers. Compare
  specifications, towing capacities, charging performance
  and real-world range estimates across the UK's leading
  electric vehicles.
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
  <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-4">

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
    <select
  value={rangeFilter}
  onChange={(e) => setRangeFilter(e.target.value)}
  className="rounded-xl bg-slate-800 border border-slate-700 px-4 py-3"
>
  <option value="All">All Ranges</option>
  <option value="300">300+ Miles</option>
  <option value="350">350+ Miles</option>
  <option value="400">400+ Miles</option>
</select>
<select
  value={towFilter}
  onChange={(e) => setTowFilter(e.target.value)}
  className="rounded-xl bg-slate-800 border border-slate-700 px-4 py-3"
>
  <option value="All">All Towing</option>
  <option value="1000">1000kg+</option>
  <option value="1500">1500kg+</option>
  <option value="2000">2000kg+</option>
  <option value="2500">2500kg+</option>
</select>
    <div className="col-span-full">
  <label className="mb-2 block text-sm text-slate-400">
    Budget Type
  </label>

  <div className="flex gap-2">
    <button
      onClick={() => setPriceType("new")}
      className={chipClass(priceType === "new")}
    >
      New Cars
    </button>

    <button
      onClick={() => setPriceType("used")}
      className={chipClass(priceType === "used")}
    >
      Used Cars
    </button>
  </div>
</div>

  </div>
  <div className="col-span-full pt-2">
  <div className="flex items-center justify-between mb-2">
    <div className="flex items-center justify-between mb-2">
  <span className="text-sm text-slate-400">
  Maximum {priceType === "new" ? "New" : "Used"} Budget:
</span>

  <span className="text-sm font-medium text-cyan-400">
 £{maxPrice.toLocaleString()}
</span>
</div>
  </div>

  <input
    type="range"
    min="20000"
    max="100000"
    step="5000"
    value={maxPrice}
    onChange={(e) =>
      setMaxPrice(Number(e.target.value))
    }
    className="w-full"
  />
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
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
  <h2 className="text-2xl font-bold">
    All Vehicles
  </h2>

  <div className="flex items-center gap-4">
    <p className="text-sm text-slate-400">
      {filteredVehicles.length} vehicles found
    </p>

    <select
      value={sortBy}
      onChange={(e) => setSortBy(e.target.value)}
      className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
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
  <div>
    <p className="font-semibold">
  £
  {(
    priceType === "used"
      ? vehicle.estimatedUsedPrice ?? vehicle.price
      : vehicle.price
  )?.toLocaleString()}
</p>

    {priceType === "new" && vehicle.estimatedUsedPrice && (
  <p className="text-xs text-slate-400">
    Used from £{vehicle.estimatedUsedPrice.toLocaleString()}
  </p>
)}
  </div>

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

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
  <h2 className="text-2xl font-bold mb-4">
    Missing Something?
  </h2>

  <p className="text-slate-300 mb-6">
    Found incorrect vehicle data, spotted a bug,
    or want to suggest a feature? Help shape
    future GridMiles updates.
  </p>

  <Link
    href="/feedback"
    className="rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700 inline-flex"
  >
    Leave Feedback →
  </Link>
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