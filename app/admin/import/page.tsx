"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase/client";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import { revalidateVehicleCache } from "@/app/admin/actions";

const exampleTemplate = `[
  {
    "slug": "volkswagen-id-polo-pro",
    "make": "Volkswagen",
    "model": "ID.Polo",
    "variant": "Pro",
    "body_type": "Hatchback",
    "year": 2027,

    "price": 32995,
    "estimated_used_price": 21995,
    "electric_car_grant_band": "band2",

    "battery_size": 56,

    "range_wltp": 265,
    "range_real": 225,

    "efficiency": 4.0,

    "ac_charge": 11,
    "dc_charge": 135,
    "charging_10_to_80_mins": 26,

    "power_bhp": 204,
    "torque_nm": 310,

    "drive_type": "FWD",

    "tow_limit": null,
    "v2l_capable": true,
    "heat_pump_standard": false,

    "boot_space": 350,
    "seats": 5,

    "insurance_group": null,
    "vehicle_risk_rating": 28,

    "acceleration_062": 7.4,

    "vehicle_length": 4100,
    "vehicle_width": 1800,
    "vehicle_height": 1500
  }
]`;

const ALLOWED_BODY_TYPES = new Set([
  "Hatchback",
  "Saloon",
  "Estate",
  "SUV",
  "Coupe",
  "MPV",
  "Pickup",
  "Convertible",
]);

const ALLOWED_DRIVE_TYPES = new Set(["RWD", "AWD", "FWD"]);

function normaliseGrantBand(value: unknown): "band1" | "band2" | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().toLowerCase().replace(/\s+/g, "");
  if (cleaned === "band1" || cleaned === "1") return "band1";
  if (cleaned === "band2" || cleaned === "2") return "band2";
  return null;
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function toNullableInt(value: unknown): number | null {
  const num = toNullableNumber(value);
  return num !== null ? Math.round(num) : null;
}

export default function VehicleImportPage() {
  const [jsonText, setJsonText] = useState("");
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [validationResult, setValidationResult] = useState("");
  const [importResult, setImportResult] = useState("");
  const [valid, setValid] = useState(false);
  const [importing, setImporting] = useState(false);
  const [copied, setCopied] = useState(false);

  function handleJsonChange(value: string) {
    setJsonText(value);
    if (valid) {
      setValid(false);
    }
  }

  function clearJson() {
    if (!confirm("Clear all JSON and results?")) {
      return;
    }

    setJsonText("");
    setVehicles([]);
    setValidationResult("");
    setImportResult("");
    setValid(false);
  }

  function validateJson() {
    setImportResult("");
    setValidationResult("");
    setValid(false);
    setVehicles([]);

    try {
      const parsed = JSON.parse(jsonText);

      if (!Array.isArray(parsed)) {
        setValidationResult("❌ JSON must contain an array of vehicles.");
        return;
      }

      if (parsed.length === 0) {
        setValidationResult("❌ JSON array is empty.");
        return;
      }

      const errors: string[] = [];

      // Whitelist & normalise exact Postgres columns so unknown AI keys never break upsert
      const normalised = parsed.map((v, idx) => {
        const slug =
          typeof v.slug === "string" ? v.slug.trim().toLowerCase() : "";
        const make = typeof v.make === "string" ? v.make.trim() : "";
        const model = typeof v.model === "string" ? v.model.trim() : "";
        const variant = typeof v.variant === "string" ? v.variant.trim() : "";
        const label = slug || `Row #${idx + 1}`;

        if (!slug || !make || !model || !variant) {
          errors.push(
            `${label}: missing required field(s) (slug, make, model, variant)`
          );
        }

        const rawBodyType =
          typeof v.body_type === "string" ? v.body_type.trim() : null;
        if (rawBodyType && !ALLOWED_BODY_TYPES.has(rawBodyType)) {
          errors.push(`${label}: invalid body_type "${rawBodyType}"`);
        }

        const rawDriveType =
          typeof v.drive_type === "string"
            ? v.drive_type.trim().toUpperCase()
            : null;
        if (rawDriveType && !ALLOWED_DRIVE_TYPES.has(rawDriveType)) {
          errors.push(`${label}: invalid drive_type "${rawDriveType}"`);
        }

        const grantBand = normaliseGrantBand(v.electric_car_grant_band);
        if (
          v.electric_car_grant_band !== undefined &&
          v.electric_car_grant_band !== null &&
          v.electric_car_grant_band !== "" &&
          grantBand === null
        ) {
          errors.push(
            `${label}: electric_car_grant_band must be "band1", "band2", or null`
          );
        }

        const insuranceGroup = toNullableInt(v.insurance_group);
        if (
          insuranceGroup !== null &&
          (insuranceGroup < 1 || insuranceGroup > 50)
        ) {
          errors.push(
            `${label}: insurance_group (${insuranceGroup}) must be between 1 and 50`
          );
        }

        const vehicleRiskRating = toNullableInt(v.vehicle_risk_rating);
        if (
          vehicleRiskRating !== null &&
          (vehicleRiskRating < 1 || vehicleRiskRating > 99)
        ) {
          errors.push(
            `${label}: vehicle_risk_rating (${vehicleRiskRating}) must be between 1 and 99`
          );
        }

        return {
          slug,
          make,
          model,
          variant,
          body_type: rawBodyType,
          year: toNullableInt(v.year),

          price: toNullableInt(v.price),
          estimated_used_price: toNullableInt(v.estimated_used_price),
          electric_car_grant_band: grantBand,

          battery_size: toNullableNumber(v.battery_size),
          range_wltp: toNullableInt(v.range_wltp),
          range_real: toNullableInt(v.range_real),
          efficiency: toNullableNumber(v.efficiency),

          ac_charge: toNullableNumber(v.ac_charge),
          dc_charge: toNullableInt(v.dc_charge),
          charging_10_to_80_mins: toNullableInt(v.charging_10_to_80_mins),

          power_bhp: toNullableInt(v.power_bhp),
          torque_nm: toNullableInt(v.torque_nm),
          drive_type: rawDriveType,

          tow_limit: toNullableInt(v.tow_limit),
          v2l_capable: Boolean(v.v2l_capable ?? false),
          heat_pump_standard: Boolean(v.heat_pump_standard ?? false),

          boot_space: toNullableInt(v.boot_space),
          seats: toNullableInt(v.seats),

          insurance_group: insuranceGroup,
          vehicle_risk_rating: vehicleRiskRating,

          acceleration_062: toNullableNumber(v.acceleration_062),
          vehicle_length: toNullableInt(v.vehicle_length),
          vehicle_width: toNullableInt(v.vehicle_width),
          vehicle_height: toNullableInt(v.vehicle_height),
        };
      });

      const seenSlugs = new Set<string>();
      const duplicateSlugs = new Set<string>();

      for (const v of normalised) {
        if (!v.slug) continue;
        if (seenSlugs.has(v.slug)) {
          duplicateSlugs.add(v.slug);
        }
        seenSlugs.add(v.slug);
      }

      if (duplicateSlugs.size > 0) {
        errors.unshift(
          `Duplicate slug(s) found in JSON: ${[...duplicateSlugs].join(", ")}`
        );
      }

      if (errors.length > 0) {
        setValidationResult(`❌ Validation failed:\n• ${errors.join("\n• ")}`);
        return;
      }

      setVehicles(normalised);
      setValidationResult(
        `✅ Validation Passed — ${normalised.length} vehicle(s) ready to import`
      );
      setValid(true);
    } catch {
      setValidationResult("❌ Invalid JSON syntax — check commas and quotes.");
    }
  }

  async function importVehicles() {
    try {
      setImporting(true);
      setImportResult("");

      const slugs = vehicles.map((v) => v.slug);
      const { data: existingVehicles, error: lookupError } = await supabase
        .from("vehicles")
        .select("slug")
        .in("slug", slugs);

      if (lookupError) {
        setImportResult(
          `❌ Failed to check existing vehicles: ${lookupError.message}`
        );
        return;
      }

      const existingSlugs = new Set(
        existingVehicles?.map((v) => v.slug) ?? []
      );

      const newCount = vehicles.filter((v) => !existingSlugs.has(v.slug)).length;
      const updateCount = vehicles.filter((v) =>
        existingSlugs.has(v.slug)
      ).length;

      const { error } = await supabase.from("vehicles").upsert(vehicles, {
        onConflict: "slug",
      });

      if (error) {
        setImportResult(`❌ Import failed: ${error.message}`);
        return;
      }

      await revalidateVehicleCache(slugs);

      setImportResult(
        `✅ ${newCount} new vehicle(s) added, ${updateCount} vehicle(s) updated (cache refreshed)`
      );
    } finally {
      setImporting(false);
    }
  }

  async function copyTemplate() {
    await navigator.clipboard.writeText(exampleTemplate);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 3000);
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">Vehicle JSON Import</h1>

            <p className="mt-1 text-slate-400">
              Import one or many vehicles into GridMiles.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/vehicles"
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:text-white"
            >
              View Vehicles
            </Link>
            <Link
              href="/admin"
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:text-white"
            >
              ← Back to Admin
            </Link>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-4">
          <button
            onClick={copyTemplate}
            className="cursor-pointer rounded-xl bg-slate-700 px-4 py-2 font-medium transition-colors hover:bg-slate-600"
          >
            Copy Template
          </button>
          {copied && (
            <p className="text-sm text-emerald-400">
              ✅ Template copied to clipboard
            </p>
          )}
        </div>

        <p className="mb-4 text-sm text-slate-400">
          Copy the GridMiles template and paste it into ChatGPT, Gemini, Claude
          or Copilot. Ask the AI to create additional EVs using the same format.
        </p>

        <div className="rounded-2xl border border-slate-800 p-6">
          <textarea
            value={jsonText}
            onChange={(e) => handleJsonChange(e.target.value)}
            placeholder="Paste vehicle JSON here..."
            className="h-[500px] w-full rounded-xl border border-slate-700 bg-slate-900 p-4 font-mono text-sm"
          />

          <div className="mt-4 flex gap-4">
            <button
              onClick={validateJson}
              className="cursor-pointer rounded-xl bg-cyan-600 px-6 py-3 font-medium hover:bg-cyan-700"
            >
              Validate
            </button>

            <button
              onClick={importVehicles}
              disabled={!valid || importing}
              className="cursor-pointer rounded-xl bg-emerald-600 px-6 py-3 font-medium hover:bg-emerald-700 disabled:opacity-50"
            >
              {importing ? "Importing..." : "Import"}
            </button>

            <button
              onClick={clearJson}
              className="cursor-pointer rounded-xl bg-red-600 px-6 py-3 font-medium hover:bg-red-700"
            >
              Clear
            </button>
          </div>

          {validationResult && (
            <div className="mt-6 whitespace-pre-line rounded-xl border border-slate-800 p-4 text-sm">
              {validationResult}
            </div>
          )}

          {importResult && (
            <div className="mt-4 rounded-xl border border-slate-800 p-4 text-sm">
              {importResult}
            </div>
          )}
        </div>

        {vehicles.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-slate-300">
                <tr>
                  <th className="p-4 text-left">Make</th>
                  <th className="p-4 text-left">Model</th>
                  <th className="p-4 text-left">Variant</th>
                  <th className="p-4 text-left">Price / Grant</th>
                  <th className="p-4 text-left">10–80% DC</th>
                  <th className="p-4 text-left">Insurance</th>
                  <th className="p-4 text-left">Features</th>
                </tr>
              </thead>

              <tbody>
                {vehicles.map((vehicle) => (
                  <tr
                    key={vehicle.slug}
                    className="border-t border-slate-800"
                  >
                    <td className="p-4 font-medium">{vehicle.make}</td>
                    <td className="p-4">{vehicle.model}</td>
                    <td className="p-4 text-slate-300">{vehicle.variant}</td>
                    <td className="p-4">
                      <div>£{vehicle.price?.toLocaleString() ?? "N/A"}</div>
                      {vehicle.electric_car_grant_band && (
                        <span className="mt-1 inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
                          ECG{" "}
                          {vehicle.electric_car_grant_band === "band1"
                            ? "Band 1 (£3,750)"
                            : "Band 2 (£1,500)"}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {vehicle.charging_10_to_80_mins
                        ? `${vehicle.charging_10_to_80_mins} mins`
                        : "—"}
                    </td>
                    <td className="p-4">
                      {vehicle.vehicle_risk_rating
                        ? `VRR ${vehicle.vehicle_risk_rating}/99`
                        : vehicle.insurance_group
                          ? `Group ${vehicle.insurance_group}/50`
                          : "—"}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {vehicle.v2l_capable && (
                          <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-xs text-cyan-300">
                            V2L
                          </span>
                        )}
                        {vehicle.heat_pump_standard && (
                          <span className="rounded bg-amber-500/15 px-2 py-0.5 text-xs text-amber-300">
                            Heat Pump
                          </span>
                        )}
                        {!vehicle.v2l_capable &&
                          !vehicle.heat_pump_standard && (
                            <span className="text-slate-500">—</span>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}
