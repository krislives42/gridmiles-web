"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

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
  range_real: number | null;
  tow_limit: number | null;
}

export default function AdminVehiclesPage() {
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

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const searchText =
        `${vehicle.make} ${vehicle.model} ${vehicle.variant}`.toLowerCase();

      return searchText.includes(search.toLowerCase());
    });
  }, [vehicles, search]);

  return (
    <SiteLayout>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
  <div>
    <h1 className="text-4xl font-bold">
      Vehicle Admin
    </h1>

    <p className="mt-2 text-slate-400">
      {filteredVehicles.length} vehicles
    </p>
  </div>

  <div className="flex gap-3">
    <Link
      href="/admin/import"
      className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
    >
      📥 Import JSON
    </Link>

    <button
      onClick={logout}
      className="cursor-pointer rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium transition-colors hover:border-slate-600 hover:bg-slate-800"
    >
      Logout
    </button>
  </div>
</div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search make, model or variant..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3"
        />
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-800 p-6">
          Loading vehicles...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800">
          <table className="w-full">
            <thead className="bg-slate-900">
              <tr className="text-left">
                <th className="p-4">Make</th>
                <th className="p-4">Model</th>
                <th className="p-4">Variant</th>
                <th className="p-4">New Price</th>
                <th className="p-4">Est. Used</th>
                <th className="p-4">Range</th>
                <th className="p-4">Tow</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredVehicles.map((vehicle) => (
                <tr
                  key={vehicle.id}
                  className="border-t border-slate-800 hover:bg-slate-900/50"
                >
                  <td className="p-4">
                    {vehicle.make}
                  </td>

                  <td className="p-4">
                    {vehicle.model}
                  </td>

                  <td className="p-4">
                    {vehicle.variant}
                  </td>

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
                    {vehicle.range_real
                      ? `${vehicle.range_real} mi`
                      : "N/A"}
                  </td>

                  <td className="p-4">
                    {vehicle.tow_limit
                      ? `${vehicle.tow_limit} kg`
                      : "N/A"}
                  </td>

                  <td className="p-4">
                    <Link
                      href={`/admin/vehicles/${vehicle.slug}`}
                      className="rounded-lg bg-cyan-600 px-3 py-2 text-sm font-medium hover:bg-cyan-700"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredVehicles.length === 0 && (
            <div className="p-8 text-center text-slate-400">
              No vehicles found.
            </div>
          )}
        </div>
      )}
      <SiteFooter />
    </SiteLayout>
  );
}