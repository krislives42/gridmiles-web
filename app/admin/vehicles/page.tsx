"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { supabase } from "@/app/lib/supabase/client";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";

async function logout() {
  await supabase.auth.signOut();
  window.location.href = "/login";
}

interface Vehicle {
  id: string;
  slug: string;
  make: string;
  model: string;
  variant: string;
  body_type: string | null;
  price: number | null;
  estimated_used_price: number | null;
  electric_car_grant_band: string | null;
  range_real: number | null;
  efficiency: number | null;
  charging_10_to_80_mins: number | null;
  insurance_group: number | null;
  vehicle_risk_rating: number | null;
  tow_limit: number | null;
}

type MissingFilterKey =
  | ""
  | "charging10to80Mins"
  | "insurance"
  | "estimatedUsedPrice"
  | "efficiency"
  | "rangeReal"
  | "price";

const MISSING_FILTER_OPTIONS: { value: MissingFilterKey; label: string }[] = [
  { value: "", label: "All Vehicles (No Spec Filter)" },
  { value: "charging10to80Mins", label: "Missing 10–80% Rapid Charge Time" },
  { value: "insurance", label: "Missing Insurance Rating (VRR / Group)" },
  { value: "estimatedUsedPrice", label: "Missing Estimated Used Price" },
  { value: "efficiency", label: "Missing Efficiency (mi/kWh)" },
  { value: "rangeReal", label: "Missing Real-World Range" },
  { value: "price", label: "Missing List Price (RRP £)" },
];

function isValidMissingFilter(value: string): value is MissingFilterKey {
  return MISSING_FILTER_OPTIONS.some((opt) => opt.value === value);
}

function AdminVehiclesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const normalizedMissingParam = searchParams.get("missing") ?? "";
  const activeMissingFilter: MissingFilterKey = isValidMissingFilter(
    normalizedMissingParam
  )
    ? normalizedMissingParam
    : "";

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadVehicles() {
      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .order("make")
        .order("model");

      if (error) {
        console.error(error);
      } else {
        setVehicles(data ?? []);
      }

      setLoading(false);
    }

    loadVehicles();
  }, []);

  function handleMissingFilterChange(nextFilter: MissingFilterKey) {
    if (!nextFilter) {
      router.replace("/admin/vehicles", { scroll: false });
    } else {
      router.replace(
        `/admin/vehicles?missing=${encodeURIComponent(nextFilter)}`,
        { scroll: false }
      );
    }
  }

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      if (activeMissingFilter === "charging10to80Mins") {
        if (
          vehicle.charging_10_to_80_mins !== null &&
          vehicle.charging_10_to_80_mins > 0
        ) {
          return false;
        }
      } else if (activeMissingFilter === "insurance") {
        if (
          vehicle.vehicle_risk_rating !== null ||
          vehicle.insurance_group !== null
        ) {
          return false;
        }
      } else if (activeMissingFilter === "estimatedUsedPrice") {
        if (
          vehicle.estimated_used_price !== null &&
          vehicle.estimated_used_price > 0
        ) {
          return false;
        }
      } else if (activeMissingFilter === "efficiency") {
        if (vehicle.efficiency !== null && vehicle.efficiency > 0) {
          return false;
        }
      } else if (activeMissingFilter === "rangeReal") {
        if (vehicle.range_real !== null && vehicle.range_real > 0) {
          return false;
        }
      } else if (activeMissingFilter === "price") {
        if (vehicle.price !== null && vehicle.price > 0) {
          return false;
        }
      }

      const searchText =
        `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.toLowerCase();

      return searchText.includes(search.toLowerCase());
    });
  }, [vehicles, search, activeMissingFilter]);

  const activeFilterLabel = MISSING_FILTER_OPTIONS.find(
    (opt) => opt.value === activeMissingFilter
  )?.label;

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Vehicle Database</h1>
          <p className="text-sm text-slate-400">
            {filteredVehicles.length} vehicle
            {filteredVehicles.length === 1 ? "" : "s"}
            {activeMissingFilter && activeFilterLabel
              ? ` • Filtered by: ${activeFilterLabel}`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/import"
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            📥 Import JSON
          </Link>

          <Link
            href="/admin"
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:text-white"
          >
            ← Back to Admin
          </Link>

        </div>
      </div>

      {/* Search & Missing Spec Filter Bar */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            type="text"
            placeholder="Search make, model or variant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div>
          <select
            aria-label="Filter by missing specification"
            value={activeMissingFilter}
            onChange={(e) =>
              handleMissingFilterChange(e.target.value as MissingFilterKey)
            }
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
          >
            {MISSING_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeMissingFilter && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <span>
            Showing vehicles flagged under:{" "}
            <strong>{activeFilterLabel}</strong>
          </span>
          <button
            type="button"
            onClick={() => handleMissingFilterChange("")}
            className="cursor-pointer rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            Clear Filter ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
          Loading vehicles...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800">
          <table className="w-full">
            <thead className="bg-slate-900">
              <tr className="text-left text-sm text-slate-300">
                <th className="p-4">Make</th>
                <th className="p-4">Model</th>
                <th className="p-4">Variant</th>
                <th className="p-4">New Price</th>
                <th className="p-4">Est. Used</th>
                <th className="p-4">Range</th>
                <th className="p-4">10–80%</th>
                <th className="p-4">Insurance</th>
                <th className="p-4">Tow</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredVehicles.map((vehicle) => (
                <tr
                  key={vehicle.id}
                  className="border-t border-slate-800 text-sm hover:bg-slate-900/50"
                >
                  <td className="p-4 font-medium">{vehicle.make}</td>

                  <td className="p-4">{vehicle.model}</td>

                  <td className="p-4 text-slate-300">{vehicle.variant}</td>

                  <td className="p-4">
                    {vehicle.price
                      ? `£${vehicle.price.toLocaleString()}`
                      : "N/A"}
                  </td>

                  <td className="p-4 text-emerald-400">
                    {vehicle.estimated_used_price
                      ? `£${vehicle.estimated_used_price.toLocaleString()}`
                      : "N/A"}
                  </td>

                  <td className="p-4">
                    {vehicle.range_real ? `${vehicle.range_real} mi` : "N/A"}
                  </td>

                  <td className="p-4">
                    {vehicle.charging_10_to_80_mins
                      ? `${vehicle.charging_10_to_80_mins}m`
                      : "N/A"}
                  </td>

                  <td className="p-4">
                    {vehicle.vehicle_risk_rating !== null
                      ? `VRR ${vehicle.vehicle_risk_rating}`
                      : vehicle.insurance_group !== null
                        ? `Grp ${vehicle.insurance_group}`
                        : "N/A"}
                  </td>

                  <td className="p-4">
                    {vehicle.tow_limit ? `${vehicle.tow_limit} kg` : "N/A"}
                  </td>

                  <td className="p-4">
                    <Link
                      href={`/admin/vehicles/${vehicle.slug}`}
                      className="rounded-lg bg-cyan-600 px-3 py-2 text-xs font-medium text-white hover:bg-cyan-700"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredVehicles.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-400">
              No vehicles found matching the current filter.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminVehiclesPage() {
  return (
    <SiteLayout>
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl space-y-8 p-6 text-white">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
              Loading vehicle database...
            </div>
          </div>
        }
      >
        <AdminVehiclesContent />
      </Suspense>
      <SiteFooter />
    </SiteLayout>
  );
}
