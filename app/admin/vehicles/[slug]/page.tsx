"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { supabase } from "@/app/lib/supabase/client";
import { revalidateVehicleCache } from "@/app/admin/actions";

import SiteFooter from "@/app/components/layouts/SiteFooter";
import SiteLayout from "@/app/components/layouts/SiteLayout";

interface Vehicle {
  id: string;
  slug: string;
  make: string;
  model: string;
  variant: string;

  price: number | null;
  estimated_used_price: number | null;

  range_real: number | null;
  range_wltp: number | null;

  battery_size: number | null;

  efficiency: number | null;

  dc_charge: number | null;
  ac_charge: number | null;

  tow_limit: number | null;
}

function parseNullableNumber(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function VehicleEditPageContent() {
  const params = useParams();
  const slug = params.slug as string;

  const router = useRouter();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadVehicle();
  }, []);

  async function loadVehicle() {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setVehicle(data);
    setLoading(false);
  }

  async function saveVehicle() {
    if (!vehicle) return;

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("vehicles")
      .update({
        price: vehicle.price,
        estimated_used_price: vehicle.estimated_used_price,
        range_real: vehicle.range_real,
        range_wltp: vehicle.range_wltp,
        battery_size: vehicle.battery_size,
        efficiency: vehicle.efficiency,
        ac_charge: vehicle.ac_charge,
        dc_charge: vehicle.dc_charge,
        tow_limit: vehicle.tow_limit,
      })
      .eq("slug", vehicle.slug)
      .select("*");

    if (error) {
      setMessage(error.message);
    } else {
      await revalidateVehicleCache([vehicle.slug]);
      setMessage("Vehicle updated successfully.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <SiteLayout>
        <div className="py-12">Loading...</div>
        <SiteFooter />
      </SiteLayout>
    );
  }

  if (!vehicle) {
    return (
      <SiteLayout>
        <div className="py-12">Vehicle not found.</div>
        <SiteFooter />
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">
            {vehicle.make} {vehicle.model}
          </h1>

          <p className="text-slate-400">{vehicle.variant}</p>
        </div>

        <button
          onClick={() => router.push("/admin/vehicles")}
          className="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
        >
          Back
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Field
          label="Price"
          value={vehicle.price}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              price: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="Estimated Used Price"
          value={vehicle.estimated_used_price}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              estimated_used_price: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="WLTP Range"
          value={vehicle.range_wltp}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              range_wltp: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="Real Range"
          value={vehicle.range_real}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              range_real: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="Battery Size"
          value={vehicle.battery_size}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              battery_size: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="Efficiency"
          value={vehicle.efficiency}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              efficiency: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="AC Charge"
          value={vehicle.ac_charge}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              ac_charge: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="DC Charge"
          value={vehicle.dc_charge}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              dc_charge: parseNullableNumber(value),
            })
          }
        />

        <Field
          label="Tow Limit"
          value={vehicle.tow_limit}
          onChange={(value) =>
            setVehicle({
              ...vehicle,
              tow_limit: parseNullableNumber(value),
            })
          }
        />
      </div>

      <div className="mt-10 flex gap-4">
        <button
          onClick={saveVehicle}
          disabled={saving}
          className="rounded-xl bg-cyan-600 px-6 py-3 font-medium hover:bg-cyan-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>

        {message && (
          <div className="flex items-center text-sm text-emerald-400">
            {message}
          </div>
        )}
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}

export default function VehicleEditPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VehicleEditPageContent />
    </Suspense>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm text-slate-400">{label}</label>

      <input
        type="number"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3"
      />
    </div>
  );
}
